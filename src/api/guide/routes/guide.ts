import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::guide.guide', {
  only: ['find', 'findOne'],
  config: {
    find:    { middlewares: ['api::guide.guides-populate'] },
    findOne: { middlewares: ['api::guide.guide-populate'] },
  },
});
