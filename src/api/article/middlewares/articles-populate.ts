import { applySearchProjection } from '../../search-indexer/utils/search-projection';

/**
 * `articles-populate` middleware
 *
 * Injects a shallow populate for article list (find) responses:
 * poster and categories.
 */

const populate = {
  poster: {
    fields: ['url', 'alternativeText', 'formats', 'focalPoint'],
  },
  news_author: {
    fields: ['username', 'firstname', 'lastname'],
  },
  categories: {
    fields: ['name', 'documentId'],
  },
};

export default function articlesPopulate() {
  return async (ctx, next) => {
    if (!applySearchProjection(ctx, { fields: ['content'] })) {
      ctx.query.populate = populate;
    }
    await next();
  };
}
