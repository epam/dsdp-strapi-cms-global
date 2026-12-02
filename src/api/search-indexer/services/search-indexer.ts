import { randomUUID } from 'node:crypto';
import type { Core, UID } from '@strapi/strapi';
import { extractSearchText } from '../utils/content-text';
import {
  DEFAULT_LOCALE,
  INDEXABLE_TYPES,
  INDEXED_TYPES,
  SCHEMA_VERSION,
  type EsDocumentDto,
  type EventType,
  type IndexableType,
  type TagEventDto,
  type TagRef,
} from '../constants';
import type { SearchServiceClient } from './client';

export type DocumentMiddleware = Parameters<Core.Strapi['documents']['use']>[0];
type MiddlewareContext = Parameters<DocumentMiddleware>[0];
type MiddlewareNext = Parameters<DocumentMiddleware>[1];

type PopulateValue = true | { fields?: readonly string[]; populate?: PopulateMap };
type PopulateMap = Record<string, PopulateValue>;

/** A content document to re-index, identified by its content-type UID + id. */
export type ReindexTarget = { uid: UID.ContentType; documentId: string };

/** Sub-route of the webhook URL that tag events are POSTed to. */
const TAG_EVENT_PATH = '/tags';

/**
 * Mirrors published Strapi content into search-service as delta events.
 *
 * - `handle` — live document-service middleware; diffs pre/post published
 *   state per locale on every write and emits UPSERT/DELETE immediately.
 * - `reindexDocuments` / `emitTagEvent` — targeted re-index when a document's
 *   denormalized tag data changes without the document itself being written.
 *
 * Full-index rebuilds (bootstrapping an empty index, mapping/analyzer changes)
 * are owned by search-service's `POST /_webhook/reindex-all`, which pulls
 * published content straight from Strapi's REST API — this service only
 * produces deltas.
 */
export class SearchIndexerService {
  private static readonly INDEXABLE_ACTIONS = new Set([
    'create',
    'update',
    'delete',
    'publish',
    'unpublish',
    'discardDraft',
  ]);

  /** Relations to pull for the payload, by attribute name → how to populate it. */
  private static readonly RELATION_POPULATE: PopulateMap = {
    categories: { fields: ['name'] },
    // Tags need a nested component populate rather than a field list: the ES
    // `tags` field is built from synonym values, and `tagRefs` additionally needs
    // each tag's documentId (returned by default when no `fields` filter is set).
    tags: { populate: { synonyms: true } },
  };

  /** Inverse of `INDEXED_TYPES`, for resolving a document-service event's uid. */
  private static readonly TYPE_BY_UID = new Map<string, IndexableType>(
    INDEXABLE_TYPES.map((type) => [INDEXED_TYPES[type].uid, type]),
  );

  constructor(private readonly strapi: Core.Strapi) {}

  private get client(): SearchServiceClient {
    return this.strapi.service('api::search-indexer.client') as unknown as SearchServiceClient;
  }

  // ---------------------------------------------------------------------------
  // Live middleware
  // ---------------------------------------------------------------------------

  async handle(context: MiddlewareContext, next: MiddlewareNext) {
    if (!this.client.isEnabled()) {
      return next();
    }

    const type = SearchIndexerService.resolveIndexableType(context.uid);
    if (!type) {
      return next();
    }

    const action = context.action;
    if (!SearchIndexerService.INDEXABLE_ACTIONS.has(action)) {
      return next();
    }

    const locales = await this.getSupportedLocales();

    const preDocumentId = SearchIndexerService.extractDocumentId(context, undefined);

    // Capture pre-state for actions where the document may disappear or
    // its publication state may flip. `create` has no pre-state.
    const before =
      action === 'create' || !preDocumentId
        ? new Map<string, Record<string, unknown>>()
        : await this.findPublishedByLocale(type, preDocumentId, locales);

    const result = await next();

    const documentId = SearchIndexerService.extractDocumentId(context, result);
    if (!documentId) {
      return result;
    }

    // For delete the document no longer exists; produce DELETE for
    // every locale that *was* published before the op.
    const after =
      action === 'delete'
        ? new Map<string, Record<string, unknown>>()
        : await this.findPublishedByLocale(type, documentId, locales);

    const seen = new Set<string>([...before.keys(), ...after.keys()]);
    const occurredAt = new Date();
    const dtos: EsDocumentDto[] = [];

    for (const locale of seen) {
      const post = after.get(locale);
      const wasPublished = before.has(locale);

      if (post) {
        dtos.push(SearchIndexerService.buildUpsertDto(type, documentId, locale, post, occurredAt));
        continue;
      }

      if (wasPublished) {
        dtos.push(SearchIndexerService.buildDeleteDto(type, documentId, locale, occurredAt));
      }
    }

    await Promise.all(dtos.map((dto) => this.emit(dto)));

    return result;
  }

  private async findPublishedByLocale(
    type: IndexableType,
    documentId: string,
    locales: string[],
  ): Promise<Map<string, Record<string, unknown>>> {
    const uid = INDEXED_TYPES[type].uid as UID.ContentType;
    const populate = SearchIndexerService.buildPopulateQuery(type);
    const entries = await Promise.all(
      locales.map(async (locale): Promise<[string, Record<string, unknown>] | null> => {
        try {
          const doc = (await this.strapi.documents(uid).findOne({
            documentId,
            locale,
            status: 'published',
            // PopulateMap is built dynamically, so it cannot satisfy the per-content-type populate type
            populate: populate as any,
          })) as Record<string, unknown> | null;
          return doc ? [locale, doc] : null;
        } catch {
          // findOne returning a not-found is fine; only true errors land here
          return null;
        }
      }),
    );

    const result = new Map<string, Record<string, unknown>>();
    for (const entry of entries) {
      if (entry) {
        result.set(entry[0], entry[1]);
      }
    }
    return result;
  }

  private emit(dto: EsDocumentDto): Promise<void> {
    return this.emitEvent(dto, dto.documentId);
  }

  /**
   * Deliver one event and log the outcome. `describe` identifies the subject in
   * log lines (e.g. `nws-1-en` for content, `tag=abc locale=en` for a tag event).
   * Never throws — webhook failures must not fail the CMS write.
   */
  private async emitEvent(
    event: EsDocumentDto | TagEventDto,
    describe: string,
    pathSuffix = '',
  ): Promise<void> {
    const result = await this.client.send(event, pathSuffix);
    switch (result.status) {
      case 'delivered':
        this.strapi.log.debug(
          `[search-indexer] delivered ${event.eventType} ${describe} (event=${event.eventId})`,
        );
        return;
      case 'misconfigured':
        this.strapi.log.warn(
          `[search-indexer] webhook misconfigured (SEARCH_WEBHOOK_URL / SEARCH_WEBHOOK_TOKEN); skipping ${event.eventType} ${describe}`,
        );
        return;
      case 'failed':
        this.strapi.log.error(
          `[search-indexer] webhook delivery failed after retries for ${event.eventType} ${describe} (event=${event.eventId}): ${result.error}.`,
        );
        return;
      case 'disabled':
        return;
    }
  }

  // ---------------------------------------------------------------------------
  // Tag propagation (used by the tag-event middleware / TagIndexerService)
  // ---------------------------------------------------------------------------

  /**
   * Re-index the given content documents by emitting a fresh UPSERT for every
   * published locale. Used when a document's denormalized tag data changed
   * without the document itself being written — e.g. a tag was attached to or
   * detached from it via the Tag editor. Rebuilds tags/tagRefs from the current
   * database state; unpublished documents (absent from the index) emit nothing.
   */
  async reindexDocuments(targets: Iterable<ReindexTarget>, occurredAt: Date): Promise<void> {
    const locales = await this.getSupportedLocales();

    const jobs = Array.from(targets)
      .filter((target) => SearchIndexerService.resolveIndexableType(target.uid) !== null)
      .map(async ({ uid, documentId }) => {
        const type = SearchIndexerService.resolveIndexableType(uid) as IndexableType;
        const published = await this.findPublishedByLocale(type, documentId, locales);
        await Promise.all(
          Array.from(published, ([locale, doc]) =>
            this.emit(SearchIndexerService.buildUpsertDto(type, documentId, locale, doc, occurredAt)),
          ),
        );
      });
    await Promise.all(jobs);
  }

  /**
   * Announce a tag's synonym state (UPSERT) or its removal (DELETE) to the search
   * service, which applies it to every document carrying the tag's `tagRef`.
   */
  emitTagEvent(
    eventType: EventType,
    tagId: string,
    locale: string | null,
    synonyms: string[] = [],
  ): Promise<void> {
    const event = SearchIndexerService.buildTagEvent(eventType, tagId, locale, synonyms);
    return this.emitEvent(event, `tag=${tagId} locale=${locale ?? '*'}`, TAG_EVENT_PATH);
  }

  // ---------------------------------------------------------------------------
  // Shared: locale resolution, populate
  // ---------------------------------------------------------------------------

  /** Locale codes to index, falling back to `DEFAULT_LOCALE` when i18n is unavailable. */
  private async getSupportedLocales(): Promise<string[]> {
    try {
      const i18n = this.strapi.plugin('i18n');
      if (!i18n) {
        return [DEFAULT_LOCALE];
      }
      const locales = (await i18n.service('locales').find()) as Array<{ code: string }>;
      const codes = locales.map((l) => l.code).filter((c): c is string => typeof c === 'string');
      return codes.length > 0 ? codes : [DEFAULT_LOCALE];
    } catch {
      return [DEFAULT_LOCALE];
    }
  }

  /**
   * `populate` for an indexed type: exactly what the payload reads and nothing
   * else — the two allowlisted relations, plus the component holding the type's
   * `contentPath` when that path is not a root scalar.
   *
   * Everything the document merely happens to contain — other components,
   * dynamic zones, media, further relations — is left unfetched. It was the
   * former deep walk, which pulled the whole document graph so a discovery pass
   * could sift prose out of it, that put tag synonyms in reach of `content`.
   */
  private static buildPopulateQuery(type: IndexableType): PopulateMap {
    return {
      ...SearchIndexerService.RELATION_POPULATE,
      ...SearchIndexerService.contentPopulate(INDEXED_TYPES[type].contentPath),
    };
  }

  /**
   * Populate for one content path. A single segment is a scalar on the document
   * itself and needs none; otherwise each leading segment is a component to
   * descend into, and the last narrows that component to the field we read.
   */
  private static contentPopulate(path: readonly string[]): PopulateMap {
    const [head, ...rest] = path;
    if (rest.length === 0) {
      return {};
    }
    return rest.length === 1
      ? { [head]: { fields: rest } }
      : { [head]: { populate: SearchIndexerService.contentPopulate(rest) } };
  }

  // ---------------------------------------------------------------------------
  // uid resolution
  // ---------------------------------------------------------------------------

  private static resolveIndexableType(uid: string | undefined): IndexableType | null {
    if (!uid) {
      return null;
    }
    return SearchIndexerService.TYPE_BY_UID.get(uid) ?? null;
  }

  // ---------------------------------------------------------------------------
  // DTO building
  // ---------------------------------------------------------------------------

  private static buildUpsertDto(
    type: IndexableType,
    sourceId: string,
    locale: string,
    doc: Record<string, unknown>,
    occurredAt: Date = new Date(),
  ): EsDocumentDto {
    const { summary, content } = extractSearchText(doc, INDEXED_TYPES[type].contentPath);
    const { tags, tagRefs } = SearchIndexerService.tagProjection(doc.tags);
    return {
      ...SearchIndexerService.buildEventMetadata('UPSERT', type, sourceId, locale, occurredAt),
      payload: {
        title: typeof doc.title === 'string' ? doc.title : '',
        summary,
        content,
        tags,
        tagRefs,
        categories: SearchIndexerService.categoryNames(doc.categories),
        createdAt: SearchIndexerService.isoOrNull(doc.createdAt),
        updatedAt: SearchIndexerService.isoOrNull(doc.updatedAt),
        publishedAt: SearchIndexerService.isoOrNull(doc.publishedAt),
      },
    };
  }

  /**
   * Compact tag event: identity + new synonyms only. `occurredAt` defaults to
   * now — tag writes always postdate the content they touch.
   */
  private static buildTagEvent(
    eventType: EventType,
    tagId: string,
    locale: string | null,
    synonyms: string[] = [],
    occurredAt: Date = new Date(),
  ): TagEventDto {
    return {
      eventId: randomUUID(),
      eventType,
      occurredAt: occurredAt.toISOString(),
      occurredAtMillis: occurredAt.getTime(),
      schemaVersion: SCHEMA_VERSION,
      tagId,
      locale,
      synonyms,
    };
  }

  private static buildDeleteDto(
    type: IndexableType,
    sourceId: string,
    locale: string,
    occurredAt: Date = new Date(),
  ): EsDocumentDto {
    return {
      ...SearchIndexerService.buildEventMetadata('DELETE', type, sourceId, locale, occurredAt),
      payload: null,
    };
  }

  /**
   * Everything but `payload` — the half of the event that is identical for UPSERT
   * and DELETE. Shared so a new envelope field cannot be added to one factory and
   * forgotten in the other; omitting `payload` here keeps it required at both
   * call sites.
   */
  private static buildEventMetadata(
    eventType: EsDocumentDto['eventType'],
    type: IndexableType,
    sourceId: string,
    locale: string,
    occurredAt: Date,
  ): Omit<EsDocumentDto, 'payload'> {
    return {
      eventId: randomUUID(),
      eventType,
      occurredAt: occurredAt.toISOString(),
      occurredAtMillis: occurredAt.getTime(),
      schemaVersion: SCHEMA_VERSION,
      type,
      documentId: SearchIndexerService.buildEsDocumentId(type, sourceId, locale),
      locale,
    };
  }

  /** Composite Elasticsearch document id: `{idPrefix}-{sourceId}-{locale}`. */
  private static buildEsDocumentId(type: IndexableType, sourceId: string, locale: string): string {
    return `${INDEXED_TYPES[type].idPrefix}-${sourceId}-${locale}`;
  }

  /**
   * Project category relations into their `name` strings.
   *
   * The `name` field must stay in step with `RELATION_POPULATE` above:
   * narrowing that allowlist would leave categories unpopulated here and
   * silently yield an empty array.
   */
  private static categoryNames(categories: unknown): string[] {
    if (!Array.isArray(categories)) {
      return [];
    }
    return categories
      .map((item) =>
        item && typeof item === 'object' ? (item as Record<string, unknown>).name : undefined,
      )
      .filter((name): name is string => typeof name === 'string' && name.length > 0);
  }

  /** Non-empty `value` strings from a tag's `synonyms` component list. */
  static synonymValues(synonyms: unknown): string[] {
    if (!Array.isArray(synonyms)) {
      return [];
    }
    return synonyms
      .filter(
        (synonym): synonym is { value: string } =>
          typeof (synonym as { value?: unknown } | null)?.value === 'string' &&
          (synonym as { value: string }).value.length > 0,
      )
      .map((synonym) => synonym.value);
  }

  /**
   * Single pass over a document's `tags` relation, producing both payload
   * fields at once: the flat ES `tags` keyword field and the per-tag
   * `tagRefs`. Kept as one function so the two never re-derive
   * `synonymValues` for the same tag independently.
   */
  private static tagProjection(tags: unknown): { tags: string[]; tagRefs: TagRef[] } {
    if (!Array.isArray(tags)) {
      return { tags: [], tagRefs: [] };
    }
    const tagRefs = tags
      .filter(
        (item): item is { documentId: string; synonyms?: unknown } =>
          typeof (item as { documentId?: unknown } | null)?.documentId === 'string',
      )
      .map((tag) => ({ id: tag.documentId, synonyms: SearchIndexerService.synonymValues(tag.synonyms) }));
    return { tagRefs, tags: tagRefs.flatMap((ref) => ref.synonyms) };
  }

  private static isoOrNull(value: unknown): string | null {
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (typeof value === 'string' && value.length > 0) {
      return value;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // documentId extraction
  // ---------------------------------------------------------------------------

  static readDocumentId(source: unknown): string | undefined {
    if (source && typeof source === 'object' && 'documentId' in source) {
      const candidate = (source as { documentId?: unknown }).documentId;
      if (typeof candidate === 'string') {
        return candidate;
      }
    }
    return undefined;
  }

  private static extractDocumentId(ctx: unknown, result: unknown): string | undefined {
    return (
      SearchIndexerService.readDocumentId(ctx) ??
      SearchIndexerService.readDocumentId(result) ??
      SearchIndexerService.readDocumentId((ctx as { params?: unknown })?.params)
    );
  }
}

export default ({ strapi }: { strapi: Core.Strapi }) => new SearchIndexerService(strapi);
