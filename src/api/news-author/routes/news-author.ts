import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::news-author.news-author', {
  only: ['find'],
  config: {
    find: { middlewares: ['api::news-author.news-author-block-list'] },
  },
});
