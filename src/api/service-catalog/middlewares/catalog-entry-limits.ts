import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import type { DocumentMiddleware } from '../../../utils/document-write';

// Maximum number of entries (documents, not locale copies) the service catalog tabs are designed for.
const ENTRY_LIMITS: Record<string, { max: number; label: string }> = {
  'api::business-event.business-event': { max: 10, label: 'business events' },
  'api::category.category': { max: 20, label: 'categories' },
  'api::provider.provider': { max: 10, label: 'providers' },
};

const hasDraftAndPublish = (strapi: Core.Strapi, uid: string) =>
  (strapi.contentType(uid as any) as any)?.options?.draftAndPublish === true;

// Entries the catalog can show: published documents, or every document for types without draft & publish.
const countLiveDocuments = async (strapi: Core.Strapi, uid: string): Promise<number> => {
  const rows = await strapi.db.query(uid as any).findMany({
    select: ['documentId'],
    ...(hasDraftAndPublish(strapi, uid) ? { where: { publishedAt: { $notNull: true } } } : {}),
  });

  return new Set(rows.map((row: { documentId: string }) => row.documentId)).size;
};

const isAlreadyPublished = async (strapi: Core.Strapi, uid: string, documentId?: string): Promise<boolean> => {
  if (!documentId) return false;
  const published = await strapi.db.query(uid as any).count({
    where: { documentId, publishedAt: { $notNull: true } },
  });

  return published > 0;
};

export const createCatalogEntryLimitsMiddleware = (strapi: Core.Strapi): DocumentMiddleware =>
  async (context, next) => {
    const uid = context.contentType?.uid;
    const limit = uid ? ENTRY_LIMITS[uid] : undefined;

    if (!uid || !limit) {
      return next();
    }

    const params = (context.params ?? {}) as { documentId?: string; status?: string };
    // Drafts are not shown in the catalog, so with draft & publish an entry counts once it is published.
    // Another locale of a document that is already published (or a new locale of an existing document) adds nothing.
    // Without draft & publish every new document is live at once, a duplicated ("clone") one included.
    const addsEntry = hasDraftAndPublish(strapi, uid)
      ? (context.action === 'publish' || (context.action === 'create' && params.status === 'published'))
        && !(await isAlreadyPublished(strapi, uid, params.documentId))
      : context.action === 'create' || context.action === 'clone';

    if (addsEntry && (await countLiveDocuments(strapi, uid)) >= limit.max) {
      throw new errors.ValidationError(
        `The service catalog supports at most ${limit.max} ${limit.label}. Remove one before adding another.`,
      );
    }

    return next();
  };
