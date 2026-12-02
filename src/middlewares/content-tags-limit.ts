import type { Core, UID } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import { INDEXED_TYPES } from '../api/search-indexer/constants';
import { onDocumentWrite, type DocumentMiddleware } from '../utils/document-write';

/**
 * Document-service middleware enforcing the "max 15 tags per content item"
 * rule for the taggable content types.
 */
const TAGGED_UIDS = [
  INDEXED_TYPES.news.uid,
  INDEXED_TYPES.guide.uid,
  INDEXED_TYPES.service.uid,
];

const MAX_TAGS = 15;

type RelationRef = string | number | { documentId?: unknown; id?: unknown };

/**
 * Canonical key for a tag reference — always its `documentId`. Existing tag
 * relations are always populated with `documentId`, so a bare/legacy numeric
 * `id` reference (still accepted by Strapi's relation-write payloads) is
 * resolved to the same `documentId` via a lookup; otherwise `currentTagKeys`
 * (keyed by `documentId`) and a numeric-`id` connect/disconnect entry for the
 * *same* tag would produce different keys and skew the computed count.
 */
const resolveTagKey = async (strapi: Core.Strapi, ref: RelationRef): Promise<string | undefined> => {
  if (typeof ref === 'string') {
    return ref;
  }
  if (typeof ref === 'object' && ref !== null && typeof ref.documentId === 'string') {
    return ref.documentId;
  }
  const numericId = typeof ref === 'number' ? ref : (ref as { id?: unknown } | null)?.id;
  if (typeof numericId !== 'number' && typeof numericId !== 'string') {
    return undefined;
  }
  const tag = (await strapi.db.query('api::tag.tag').findOne({
    where: { id: numericId },
    select: ['documentId'],
  })) as { documentId?: string } | null;
  return tag?.documentId;
};

const toKeySet = async (strapi: Core.Strapi, refs: unknown): Promise<Set<string>> => {
  if (!Array.isArray(refs)) {
    return new Set();
  }
  const keys = await Promise.all(
    (refs as RelationRef[]).map((ref) => resolveTagKey(strapi, ref)),
  );
  return new Set(keys.filter((key): key is string => key !== undefined));
};

const TAGS_POPULATE: Record<string, true> = { tags: true };

const currentTagKeys = async (
  strapi: Core.Strapi,
  uid: string,
  documentId: string | undefined,
  locale: string | undefined,
): Promise<Set<string>> => {
  if (!documentId) {
    return new Set();
  }
  const doc = (await strapi.documents(uid as UID.ContentType).findOne({
    documentId,
    locale,
    status: 'draft',
    populate: TAGS_POPULATE,
  })) as { tags?: unknown } | null;
  return toKeySet(strapi, doc?.tags);
};

const resolveFinalCount = async (
  strapi: Core.Strapi,
  uid: string,
  tags: unknown,
  documentId: string | undefined,
  locale: string | undefined,
): Promise<number | undefined> => {
  if (Array.isArray(tags)) {
    return (await toKeySet(strapi, tags)).size;
  }

  if (!tags || typeof tags !== 'object') {
    return undefined;
  }

  const relation = tags as { set?: unknown; connect?: unknown; disconnect?: unknown };

  if (Array.isArray(relation.set)) {
    return (await toKeySet(strapi, relation.set)).size;
  }

  if (!Array.isArray(relation.connect) && !Array.isArray(relation.disconnect)) {
    return undefined;
  }

  const [keys, disconnectKeys, connectKeys] = await Promise.all([
    currentTagKeys(strapi, uid, documentId, locale),
    toKeySet(strapi, relation.disconnect),
    toKeySet(strapi, relation.connect),
  ]);
  const finalKeys = new Set([
    ...[...keys].filter((key) => !disconnectKeys.has(key)),
    ...connectKeys,
  ]);
  return finalKeys.size;
};

export const createContentTagsLimitMiddleware = (strapi: Core.Strapi): DocumentMiddleware =>
  onDocumentWrite(TAGGED_UIDS, async ({ uid, data, documentId, locale }) => {
    if (!('tags' in data) || data.tags == null) {
      return;
    }

    const count = await resolveFinalCount(strapi, uid, data.tags, documentId, locale);

    if (count !== undefined && count > MAX_TAGS) {
      throw new errors.ValidationError(`A content item can have at most ${MAX_TAGS} tags.`);
    }
  });
