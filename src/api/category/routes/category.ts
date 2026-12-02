import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::category.category', {
  only: ['find', 'findOne'],
  config: {
    find: {
      middlewares: ['api::category.categories-populate'],
    },
  },
});
