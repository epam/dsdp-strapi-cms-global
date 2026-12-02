import { factories } from '@strapi/strapi';

/**
 * Registers api::tag.tag as a content-API resource.
 */
export default factories.createCoreRouter('api::tag.tag', {
  only: ['find', 'findOne'],
});
