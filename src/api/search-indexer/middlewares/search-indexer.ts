import type { Core } from '@strapi/strapi';
import type { DocumentMiddleware, SearchIndexerService } from '../services/search-indexer';

/**
 * Registered manually via `strapi.documents.use(...)` in `src/index.ts` `register()`
 * — Strapi's document-service middleware chain has no auto-discovery, so this
 * factory must be imported and called explicitly, same as `service-catalog`'s.
 */
export const createSearchIndexerMiddleware = (strapi: Core.Strapi): DocumentMiddleware =>
  (context, next) => {
    const service = strapi.service(
      'api::search-indexer.search-indexer',
    ) as unknown as SearchIndexerService;
    return service.handle(context, next);
  };
