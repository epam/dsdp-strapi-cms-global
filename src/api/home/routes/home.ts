import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::home.home', {
  only: ['find'],
  config: {
    find: { middlewares: ['global::flatten-media', 'api::home.home-populate'] },
  },
});
