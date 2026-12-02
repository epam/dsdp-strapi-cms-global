import type { Core } from '@strapi/strapi';

/**
 * Fixed catalog backing the Service `roles` relation (which audience a
 * service applies to). Not editable through the API — change this list and
 * re-seed instead.
 */
const ROLE_CATALOG = [
  'individual',
  'sole-trader',
  'sole-trader-with-stamp',
  'organization',
  'organization-with-stamp',
] as const;

export default async function seedRoleCatalog(strapi: Core.Strapi): Promise<void> {
  let created = 0;

  for (const role of ROLE_CATALOG) {
    const exists = await strapi.db.query('api::role.role').findOne({ where: { role } });
    if (!exists) {
      await strapi.documents('api::role.role').create({ data: { role } });
      created++;
    }
  }

  strapi.log.info(`[seed:role-catalog] Created ${created}, skipped ${ROLE_CATALOG.length - created} (already existed)`);
}
