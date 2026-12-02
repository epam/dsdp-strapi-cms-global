/**
 * `categories-populate` middleware — list (shallow)
 */

const populate = {
  image: {
    fields: ['url', 'alternativeText', 'focalPoint'],
  },
  services: {
    fields: ['id'],
  },
};

export default function categoriesPopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();
  };
}
