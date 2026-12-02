import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::service.service', {
  only: ['find', 'findOne', 'update'],
  config: {
    find:    { middlewares: ['api::service.services-exclude-role', 'api::service.services-populate'] },
    findOne: { middlewares: ['api::service.service-populate'] },
  },
});
