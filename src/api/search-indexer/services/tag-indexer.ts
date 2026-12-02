import type { Core, UID } from '@strapi/strapi';
import { INDEXED_TYPES } from '../constants';
import type { SearchServiceClient } from './client';
import {
  SearchIndexerService,
  type DocumentMiddleware,
  type ReindexTarget,
} from './search-indexer';

type MiddlewareContext = Parameters<DocumentMiddleware>[0];
type MiddlewareNext = Parameters<DocumentMiddleware>[1];

/**
 * Propagates tag changes to the search service.
 *
 * Strapi emits no lifecycle events for relation link tables, so this
 * document-service middleware is the only interception point for tag writes.
 * Three effects, each resolved with the cheapest mechanism available:
 *
 * 1. Synonyms (rename): announced as a single compact tag event; search-service
 *    applies it to every document carrying the tag's `tagRef` with a throttled
 *    `_update_by_query`. No CMS fan-out, no relation traversal.
 *
 * 2. Membership (assign/unassign): the `_update_by_query` above only reaches
 *    documents that already carry the `tagRef`, so attach/detach must re-index
 *    the affected content. The delta is read straight from the write payload's
 *    `connect`/`disconnect` lists (what the admin UI sends) — no relation
 *    fetches at all. Only set-style writes (`data.services = [...]`), which
 *    replace the membership wholesale, fall back to a before/after diff of the
 *    linked content. Either way the fan-out is bounded to what changed.
 *
 * 3. Delete: the DELETE announce makes search-service strip the `tagRef` from
 *    every affected document in one `_update_by_query`, so the CMS does no
 *    membership reads and no fan-out at all.
 */

const TAG_UID = 'api::tag.tag';
const WRITE_ACTIONS = new Set(['create', 'update', 'delete']);

/** Tag relation field -> target content-type UID. */
const TAG_RELATIONS: ReadonlyArray<readonly [string, UID.ContentType]> = [
  ['services', INDEXED_TYPES.service.uid as UID.ContentType],
  ['guides', INDEXED_TYPES.guide.uid as UID.ContentType],
  ['articles', INDEXED_TYPES.news.uid as UID.ContentType],
];

/** documentIds from a relation input list; null when a shape isn't recognised. */
const toDocumentIds = (value: unknown): string[] | null => {
  const items = Array.isArray(value) ? value : [value];
  const ids = items.map((item) =>
    typeof item === 'string' ? item : (item as { documentId?: unknown } | null)?.documentId,
  );
  return ids.every((id): id is string => typeof id === 'string') ? ids : null;
};

/**
 * documentIds whose membership this relation write changes, read straight from
 * the write payload. Returns `null` when the payload replaces the membership
 * wholesale (set semantics or an unrecognised shape) — then the delta is only
 * knowable by diffing against the pre-state.
 */
const deltaFromWrite = (action: string, value: unknown): string[] | null => {
  if (value === undefined) {
    return [];
  }
  if (action === 'create') {
    // No pre-state: whatever the payload names is the full attach list.
    if (value === null) {
      return [];
    }
    if (Array.isArray(value) || typeof value === 'string') {
      return toDocumentIds(value);
    }
    const longhand = value as Record<string, unknown>;
    const listed = longhand.set ?? longhand.connect;
    return listed === undefined ? [] : toDocumentIds(listed);
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value) && !('set' in value)) {
    const longhand = value as Record<string, unknown>;
    const connect = longhand.connect === undefined ? [] : toDocumentIds(longhand.connect);
    const disconnect =
      longhand.disconnect === undefined ? [] : toDocumentIds(longhand.disconnect);
    if (connect !== null && disconnect !== null) {
      return [...connect, ...disconnect];
    }
  }
  return null;
};

/** Content whose membership changed: attached ∪ detached (symmetric difference). */
const membershipDelta = (
  before: Map<string, ReindexTarget>,
  after: Map<string, ReindexTarget>,
): ReindexTarget[] => [
  ...[...before].filter(([key]) => !after.has(key)).map(([, target]) => target),
  ...[...after].filter(([key]) => !before.has(key)).map(([, target]) => target),
];

export class TagIndexerService {
  constructor(private readonly strapi: Core.Strapi) {}

  private get searchIndexer(): SearchIndexerService {
    return this.strapi.service(
      'api::search-indexer.search-indexer',
    ) as unknown as SearchIndexerService;
  }

  private get client(): SearchServiceClient {
    return this.strapi.service('api::search-indexer.client') as unknown as SearchServiceClient;
  }

  async handle(context: MiddlewareContext, next: MiddlewareNext) {
    if (
      context.contentType?.uid !== TAG_UID ||
      !WRITE_ACTIONS.has(context.action) ||
      !this.client.isEnabled()
    ) {
      return next();
    }

    const params = context.params as Record<string, unknown> | undefined;
    const preDocumentId = SearchIndexerService.readDocumentId(params);
    const rawLocale = typeof params?.locale === 'string' ? params.locale : undefined;
    // `'*'` is a genuine cross-locale wildcard; an omitted locale means Strapi
    // wrote only the default locale, which is a *specific* locale, not a
    // wildcard — the two must not collapse into the same value below.
    const isWildcardLocale = rawLocale === '*';
    const dbLocale = isWildcardLocale ? undefined : rawLocale;

    // Membership delta straight from the payload; null forces the diff fallback.
    // Delete needs neither: the DELETE announce clears the tagRef ES-side.
    let payloadTargets: ReindexTarget[] | null = [];
    if (context.action !== 'delete') {
      const data = (params?.data ?? {}) as Record<string, unknown>;
      const deltas = TAG_RELATIONS.map(([field, uid]) => ({
        uid,
        ids: deltaFromWrite(context.action, data[field]),
      }));
      payloadTargets = deltas.some(({ ids }) => ids === null)
        ? null
        : deltas.flatMap(({ uid, ids }) => (ids as string[]).map((documentId) => ({ uid, documentId })));
    }

    // Pre-state is needed only for the set-style fallback diff.
    const before =
      payloadTargets !== null || context.action === 'create' || !preDocumentId
        ? new Map<string, ReindexTarget>()
        : await this.linkedContent(preDocumentId, dbLocale);

    const result = await next();

    const documentId = preDocumentId ?? SearchIndexerService.readDocumentId(result);
    if (!documentId) {
      return result;
    }

    // rebuild tags/tagRefs on the documents whose membership changed
    let targets: ReindexTarget[];
    if (payloadTargets !== null) {
      const unique = new Map(payloadTargets.map((t) => [`${t.uid}:${t.documentId}`, t]));
      targets = [...unique.values()];
    } else {
      const after = await this.linkedContent(documentId, dbLocale);
      targets = membershipDelta(before, after);
    }
    if (targets.length > 0) {
      await this.searchIndexer.reindexDocuments(targets, new Date());
    }

    // The tag event's `locale` must be a genuine wildcard only for an actual
    // `'*'` write. An omitted locale wrote just the default locale (see
    // `dbLocale` above), so it must announce that one concrete locale — sending
    // `null` here would broadcast this locale's synonyms onto every other
    // locale of the tag (the bug this comment is guarding against).
    const emitLocale: string | null = isWildcardLocale
      ? null
      : dbLocale ?? (await this.strapi.plugin('i18n').service('locales').getDefaultLocale());

    // Announce the tag's synonym state (or deletion) to documents that keep it.
    if (context.action === 'delete') {
      await this.searchIndexer.emitTagEvent('DELETE', documentId, emitLocale);
    } else {
      const synonyms = await this.currentSynonyms(documentId, dbLocale);
      await this.searchIndexer.emitTagEvent('UPSERT', documentId, emitLocale, synonyms);
    }

    return result;
  }

  /** Authoritative synonyms of the tag after the write, for the given locale. */
  private async currentSynonyms(documentId: string, locale: string | undefined): Promise<string[]> {
    const tag = (await this.strapi.documents(TAG_UID).findOne({
      documentId,
      locale,
      populate: { synonyms: true },
    })) as { synonyms?: unknown } | null;

    return SearchIndexerService.synonymValues(tag?.synonyms);
  }

  /**
   * Content documents currently attached to the tag, keyed by `uid:documentId`.
   * Fallback for set-style writes only — the delta path never loads relations.
   */
  private async linkedContent(
    documentId: string,
    locale: string | undefined,
  ): Promise<Map<string, ReindexTarget>> {
    const tag = (await this.strapi.documents(TAG_UID).findOne({
      documentId,
      locale,
      populate: { services: true, guides: true, articles: true },
    })) as Record<string, unknown> | null;
    if (!tag) {
      return new Map();
    }

    const entries = TAG_RELATIONS.flatMap(([field, uid]) => {
      const items = tag[field];
      return Array.isArray(items)
        ? items
            .filter(
              (item): item is { documentId: string } =>
                typeof (item as { documentId?: unknown } | null)?.documentId === 'string',
            )
            .map((item) => [`${uid}:${item.documentId}`, { uid, documentId: item.documentId }] as const)
        : [];
    });
    return new Map(entries);
  }
}

export default ({ strapi }: { strapi: Core.Strapi }) => new TagIndexerService(strapi);
