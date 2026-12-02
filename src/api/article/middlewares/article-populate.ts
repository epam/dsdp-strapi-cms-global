/**
 * `article-populate` middleware
 *
 * Injects a deep populate for single-article (findOne) responses:
 * poster, author with avatar, and categories.
 */

const populate = {
  poster: {
    fields: ['url', 'alternativeText', 'formats', 'focalPoint'],
  },
  news_author: {
    fields: ['username', 'firstname', 'lastname'],
    populate: {
      avatar: {
        fields: ['url', 'alternativeText', 'formats', 'focalPoint'],
      },
    },
  },
  categories: {
    fields: ['name', 'documentId'],
  },
};

export default function articlePopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();
  };
}
