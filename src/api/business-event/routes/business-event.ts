import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::business-event.business-event', {
  only: ['find', 'findOne'],
  config: {
    find:    { middlewares: ['api::business-event.business-events-populate'] },
    findOne: { middlewares: ['api::business-event.business-event-populate'] },
  },
});
