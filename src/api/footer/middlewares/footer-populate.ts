/**
 * `footer-populate` middleware
 */

import type { Core } from '@strapi/strapi';

const populate = {
  navigationGroups: {
    populate: {
      items: true,
    },
  },
  socialLinks: {
    populate: {
      icon: { fields: ['url', 'alternativeText'] },
    },
  },
};

export default (config, { strapi }: { strapi: Core.Strapi }) => {
  // Add your own logic here.
  return async (ctx, next) => {
    strapi.log.info('In footer-populate middleware.');
    ctx.query.populate = populate;

    await next();
  };
};
