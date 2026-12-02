import type { Core } from '@strapi/strapi';
import type { DocumentMiddleware } from '../services/search-indexer';
import type { TagIndexerService } from '../services/tag-indexer';

/**
 * Registered manually via `strapi.documents.use(...)` in `src/index.ts` `register()`,
 * after the search-indexer middleware — Strapi's document-service middleware chain
 * has no auto-discovery. Delegates tag-write handling to {@link TagIndexerService}.
 */
export const createTagEventMiddleware = (strapi: Core.Strapi): DocumentMiddleware =>
  (context, next) => {
    const service = strapi.service(
      'api::search-indexer.tag-indexer',
    ) as unknown as TagIndexerService;
    return service.handle(context, next);
  };
