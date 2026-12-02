import type { Core } from '@strapi/strapi';

const populate = {
  scores: true,
  valuesSection: {
    populate: {
      valueCards: true,
    },
  },
  leadershipSection: {
    populate: {
      leaders: {
        populate: {
          photo: {
            fields: ['url', 'alternativeText'],
          },
        },
      },
    },
  },
  phasesSection: {
    populate: {
      phases: true,
    },
  },
  informationSection: {
    populate: {
      image: {
        fields: ['url', 'alternativeText'],
      },
    },
  },
  ctaSection: {
    populate: {
      button: true,
    },
  },
};

export default (config, { strapi }: { strapi: Core.Strapi }) => {
  return async (ctx, next) => {
    strapi.log.info('In about-populate middleware.');
    ctx.query.populate = populate;

    await next();
  };
};