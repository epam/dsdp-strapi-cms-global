/**
 * `provider-populate` middleware — detail (deep)
 */

const populate = {
  logo: {
    fields: ['url', 'alternativeText'],
  },
  services: {
    fields: ['title', 'description', 'documentId'],
    populate: {
      icon: {
        fields: ['url', 'alternativeText'],
      },
    },
  },
};

export default function providerPopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();
  };
}
