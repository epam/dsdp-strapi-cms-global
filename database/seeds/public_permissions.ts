import type { Core } from '@strapi/strapi';

const PUBLIC_READ_ACTIONS = [
  'api::article.article.find',
  'api::article.article.findOne',
  'api::guide.guide.find',
  'api::guide.guide.findOne',
  'api::service.service.find',
  'api::service.service.findOne',
  'api::tag.tag.find',
  'api::tag.tag.findOne',
  'api::category.category.find',
  'api::category.category.findOne',
  'api::role.role.find',
  'api::role.role.findOne',
  'api::header.header.find',
  'api::footer.footer.find',
  'api::home.home.find',
  'api::global-content-setting.global-content-setting.find',
  'api::business-event.business-event.find',
  'api::business-event.business-event.findOne',
  'api::provider.provider.find',
  'api::provider.provider.findOne',
  'api::service-catalog.service-catalog.find',
  'api::my-data.my-data.find',
  'api::terms.terms.find',
  'api::contact-page.contact-page.find',
  'api::ai-chat.ai-chat.find',
  'api::sign-in-modal.sign-in-modal.find',
  'api::news-author.news-author.find',
  'api::news-author.news-author.findOne',
  'api::about.about.find',
];

/** Granted by Strapi's own default setup, but must never be reachable publicly. */
const MUST_STAY_PRIVATE = new Set([
  'plugin::users-permissions.user.find',
  'plugin::users-permissions.user.findOne',
  'plugin::users-permissions.user.count',
]);

export default async function seedPublicPermissions(strapi: Core.Strapi): Promise<void> {
  const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (!publicRole) {
    strapi.log.warn('[seed:public-permissions] Public role not found — skipping');
    return;
  }

  const existing = await strapi.db.query('plugin::users-permissions.permission').findMany({ where: { role: publicRole.id } });
  const grantedActions = new Set(existing.map((permission) => permission.action));

  const toGrant = PUBLIC_READ_ACTIONS.filter((action) => !grantedActions.has(action));
  for (const action of toGrant) {
    await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: publicRole.id } });
  }

  const toRevoke = existing.filter((permission) => MUST_STAY_PRIVATE.has(permission.action));
  for (const permission of toRevoke) {
    await strapi.db.query('plugin::users-permissions.permission').delete({ where: { id: permission.id } });
  }

  if (toGrant.length === 0 && toRevoke.length === 0) {
    strapi.log.info('[seed:public-permissions] All permissions already correct');
    return;
  }

  strapi.log.info(`[seed:public-permissions] Granted ${toGrant.length}, revoked ${toRevoke.length} permissions`);
}
