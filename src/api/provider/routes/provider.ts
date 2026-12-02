import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::provider.provider', {
  only: ['find', 'findOne'],
  config: {
    find:    { middlewares: ['api::provider.providers-populate'] },
    findOne: { middlewares: ['api::provider.provider-populate'] },
  },
});
