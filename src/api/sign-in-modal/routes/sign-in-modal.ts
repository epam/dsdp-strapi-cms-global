import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::sign-in-modal.sign-in-modal', {
  only: ['find'],
  config: {
    find: { middlewares: ['api::sign-in-modal.sign-in-modal-populate'] },
  },
});
