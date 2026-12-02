import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::about.about', {
  only: ['find'],
  config: {
    find: { middlewares: ['api::about.about-populate'] },
  },
});