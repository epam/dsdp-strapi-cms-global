import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::header.header', {
  only: ['find'],
  config: {
    find: { middlewares: ['api::header.header-populate'] },
  },
});
