import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::global-content-setting.global-content-setting', {
  only: ['find'],
  config: {
    find: { middlewares: ['global::flatten-media', 'api::global-content-setting.global-content-setting-populate'] },
  },
});
