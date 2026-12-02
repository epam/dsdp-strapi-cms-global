import { applySearchProjection } from '../../search-indexer/utils/search-projection';

/**
 * `services-populate` middleware
 */

const populate = {
  icon: {
    fields: ['url', 'alternativeText', 'focalPoint'],
  },
  categories: {
    fields: ['name', 'documentId'],
  },
  whoCanUse: {
    populate: {
      targetAudience: true,
    },
  },
  roles: {
    fields: ['role'],
  },
  provider: {
    fields: ['name', 'documentId'],
  },
  applyButton: true,
};

const searchContent = {
  populate: { serviceExplanation: { fields: ['description'] } },
};

export default function servicesPopulate() {
  return async (ctx, next) => {
    if (!applySearchProjection(ctx, searchContent)) {
      ctx.query.populate = populate;
    }
    await next();
  };
}
