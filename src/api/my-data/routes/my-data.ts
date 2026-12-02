import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::my-data.my-data', {
  only: ['find'],
  config: {
    find: { middlewares: ['api::my-data.my-data-populate'] },
  },
});
