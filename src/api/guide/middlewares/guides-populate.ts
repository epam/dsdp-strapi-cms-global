import { applySearchProjection } from '../../search-indexer/utils/search-projection';

/**
 * `guides-populate` middleware
 */

const populate = {
  categories: {
    fields: ['name', 'documentId'],
  },
};

export default function guidesPopulate() {
  return async (ctx, next) => {
    if (applySearchProjection(ctx, { fields: ['aboutContent'] })) {
      await next();
      return;
    }

    ctx.query.populate = populate;
    await next();

    const guides = ctx.body?.data;
    if (Array.isArray(guides)) {
      for (const guide of guides) {
        const words = guide.aboutContent?.trim().split(/\s+/).filter(Boolean).length ?? 0;
        guide.timeToRead = Math.ceil(words / 130);
        delete guide.aboutContent;
      }
    }
  };
}
