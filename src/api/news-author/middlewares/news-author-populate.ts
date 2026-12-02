/**
 * `news-author-populate` middleware
 *
 * Injects a populate for single news-author (findOne) responses: avatar.
 */

const populate = {
  avatar: {
    fields: ['url', 'alternativeText', 'formats'],
  },
};

export default function newsAuthorPopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();
  };
}
