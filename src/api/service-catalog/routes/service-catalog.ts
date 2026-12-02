import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::service-catalog.service-catalog', {
  only: ['find'],
  config: {
    find: { middlewares: ['api::service-catalog.service-catalog-populate'] },
  },
});
