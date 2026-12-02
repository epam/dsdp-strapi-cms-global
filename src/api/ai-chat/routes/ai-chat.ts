import { factories } from '@strapi/strapi';

// Only text fields, so no populate middleware is needed
export default factories.createCoreRouter('api::ai-chat.ai-chat', {
  only: ['find'],
});
