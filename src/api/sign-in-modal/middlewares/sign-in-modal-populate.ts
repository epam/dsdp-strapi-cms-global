/**
 * `sign-in-modal-populate` middleware
 */


const populate = {
  newUserCta: {
    fields: ['label', 'url'],
  },
};

export default () => {
  return async (ctx, next) => {
    ctx.query.populate = populate;

    await next();
  };
};
