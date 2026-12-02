/**
 * Wire contract shared by SearchIndexerService's live middleware and tag events.
 *
 * {@link INDEXED_TYPES} is the single source of truth for what is mirrored into
 * the search index. Adding or dropping an entry there is the only edit needed —
 * the {@link IndexableType} union and the Elasticsearch id prefixes are both
 * derived from it (as is `SearchIndexerService`'s uid → type lookup). The
 * parallel-table alternative (one map keyed by uid, another by type) let a
 * half-finished addition compile and leave the new type silently unindexed.
 *
 * Keys are search-service's names, not Strapi's: `api::article.article` is
 * mirrored as `news`. Both the keys and the `idPrefix` values are parsed by the
 * Java consumer; do not rename or repurpose either without a coordinated change
 * on that side.
 *
 * `contentPath` is the Strapi attribute path feeding the Elasticsearch `content`
 * field — the one payload field whose source differs per type. It drives both the
 * text projection and the `populate` query, so a component segment here is
 * automatically fetched. The ES `summary` field maps to `description` on every
 * type (`SUMMARY_PATH` in `utils/content-text.ts`). Nothing else a document
 * happens to hold is indexed as body text.
 */
export const INDEXED_TYPES = {
  service: {
    uid: 'api::service.service',
    idPrefix: 'svc',
    contentPath: ['serviceExplanation', 'description'],
  },
  guide: { uid: 'api::guide.guide', idPrefix: 'gd', contentPath: ['aboutContent'] },
  news: { uid: 'api::article.article', idPrefix: 'nws', contentPath: ['content'] },
} as const;

/** Search-service's name for an indexed content type. */
export type IndexableType = keyof typeof INDEXED_TYPES;

/** Stable iteration order over {@link INDEXED_TYPES}, typed as the union. */
export const INDEXABLE_TYPES = Object.keys(INDEXED_TYPES) as IndexableType[];

/** Stamped on every event; bump only alongside the Java `ContentEvent` DTO. */
export const SCHEMA_VERSION = 1 as const;

/** Locale to index when the i18n plugin is unavailable or reports no locales. */
export const DEFAULT_LOCALE = 'en';

/**
 * Wire contract POSTed to the search-service webhook; mirrored by the Java
 * `ContentEvent` DTO on the consumer side — keep the two in sync.
 */
export type EsDocumentDto = {
  eventId: string;
  eventType: 'UPSERT' | 'DELETE';
  occurredAt: string;
  occurredAtMillis: number;
  schemaVersion: typeof SCHEMA_VERSION;
  type: IndexableType;
  documentId: string;
  locale: string;
  payload: EsDocumentPayload | null;
};

export type EsDocumentPayload = {
  title: string;
  summary: string;
  content: string;
  tags: string[];
  tagRefs: TagRef[];
  categories: string[];
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string | null;
};

/** Per-tag reference embedded in a content payload, so search-service can
 * target a tag's documents with an `_update_by_query` on synonym changes. */
export type TagRef = { id: string; synonyms: string[] };

/** UPSERT/DELETE, shared by content and tag events. */
export type EventType = 'UPSERT' | 'DELETE';

/**
 * Compact tag event POSTed to `<webhook>/tags`. Carries only the tag's identity
 * and its new synonyms; search-service fans it out to every document holding the
 * tag's {@link TagRef} via a throttled `_update_by_query` (no CMS fan-out).
 */
export type TagEventDto = {
  eventId: string;
  eventType: EventType;
  occurredAt: string;
  occurredAtMillis: number;
  schemaVersion: typeof SCHEMA_VERSION;
  tagId: string;
  /** Locale to scope the update to; null applies across all locales of the tag. */
  locale: string | null;
  /** New synonyms for UPSERT; empty for DELETE. */
  synonyms: string[];
};
