/**
 * `business-event-populate` middleware — detail (deep)
 */

const populate = {
  logo: {
    fields: ['url', 'alternativeText', 'focalPoint'],
  },
  bulletPoints: true,
  services: {
    fields: ['title', 'description', 'documentId'],
    populate: {
      icon: {
        fields: ['url', 'alternativeText', 'focalPoint'],
      },
    },
  },
};

export default function businessEventPopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();
  };
}
