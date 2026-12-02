import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::article.article', {
  only: ['find', 'findOne'],
  config: {
    find:    { middlewares: ['api::article.articles-populate', 'global::flatten-media'] },
    findOne: { middlewares: ['api::article.article-populate', 'global::flatten-media'] },
  },
});
