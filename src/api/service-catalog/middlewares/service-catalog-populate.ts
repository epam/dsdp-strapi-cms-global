/**
 * `service-catalog-populate` middleware
 */

const populate = {
  tabs: true,
};

export default function serviceCatalogPopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();
  };
}
