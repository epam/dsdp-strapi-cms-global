/**
 * `services-exclude-role` middleware
 *
 * `roles` is a many-to-many relation, so `filters[$not][roles][role][$eq]=X`
 * does not exclude every service that *has* role X — Strapi's query engine
 * joins the relation and negates the condition per joined row, so a service
 * with roles [X, Y] still matches because row Y satisfies "role !== X". To
 * get real exclusion we resolve the documentIds of every service that has
 * role X (or any role in X's family, e.g. business-user / business-user-has-stamp)
 * up front and filter those out by id instead of by the relation.
 */

const excludeRolesQuery = (filters?: Record<string, any>): string[] | undefined => {
  const roleCondition = filters?.$not?.roles?.role;
  if (!roleCondition) return undefined;
  if (roleCondition.$eq) return [roleCondition.$eq];
  if (roleCondition.$in) return roleCondition.$in;
  return undefined;
};

export default function servicesExcludeRole() {
  return async (ctx, next) => {
    const filters = ctx.query?.filters as Record<string, any> | undefined;
    const excludeRoles = excludeRolesQuery(filters);

    if (excludeRoles?.length) {
      const { $not, ...restFilters } = filters!;

      const servicesWithRole = await strapi.documents('api::service.service').findMany({
        filters: { roles: { role: { $in: excludeRoles } } },
        status: 'published',
        fields: ['documentId'],
        limit: -1,
      });

      ctx.query.filters = {
        ...restFilters,
        documentId: { $notIn: servicesWithRole.map((service) => service.documentId) },
      };
    }

    await next();
  };
}
