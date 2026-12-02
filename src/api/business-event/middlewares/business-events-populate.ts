/**
 * `business-events-populate` middleware — list (shallow)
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

export default function businessEventsPopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    ctx.query.sort = ctx.query.sort ?? 'order:asc';
    await next();
  };
}
