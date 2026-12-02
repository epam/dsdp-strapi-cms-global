/**
 * `my-data-populate` middleware
 */

export default function myDataPopulate() {
  return async (ctx, next) => {
    ctx.query.populate = {
      availableInformationSection: { populate: { items: true } },
      dataProviders: { populate: { items: true } },
      feedbackSection: true,
      sidebar: true,
    };
    await next();
  };
}
