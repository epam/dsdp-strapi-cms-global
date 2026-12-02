import type { Core } from '@strapi/strapi';
import { seedRolePermissions, type ContentTypePermissionSpec, type PluginActionSpec } from './_admin_permission_engine';

/**
 * Read-only across the whole content model — for stakeholders who need
 * visibility into editorial/catalog content without edit rights. This role
 * is not created automatically; create an admin role named "Viewer" (or with
 * code "strapi-viewer") first, then this seed will attach permissions to it.
 */
const contentPermissions: ContentTypePermissionSpec[] = [
  { uid: 'api::article.article', read: true },
  { uid: 'api::guide.guide', read: true },
  { uid: 'api::adaptive-card.adaptive-card', read: true },
  { uid: 'api::business-event.business-event', read: true },
  { uid: 'api::category.category', read: true },
  { uid: 'api::news-author.news-author', read: true },
  { uid: 'api::provider.provider', read: true },
  { uid: 'api::service.service', read: true },
  { uid: 'api::tag.tag', read: true },
  { uid: 'api::role.role', read: true },
  { uid: 'api::about.about', read: true },
  { uid: 'api::footer.footer', read: true },
  { uid: 'api::header.header', read: true },
  { uid: 'api::home.home', read: true },
  { uid: 'api::global-content-setting.global-content-setting', read: true },
  { uid: 'api::service-catalog.service-catalog', read: true },
  { uid: 'api::my-data.my-data', read: true },
  { uid: 'api::terms.terms', read: true },
  { uid: 'api::contact-page.contact-page', read: true },
  { uid: 'api::ai-chat.ai-chat', read: true },
  { uid: 'api::sign-in-modal.sign-in-modal', read: true },
];

const pluginPermissions: PluginActionSpec[] = [];

export default async function seedViewerPermissions(strapi: Core.Strapi): Promise<void> {
  await seedRolePermissions(strapi, 'strapi-viewer', 'Viewer', contentPermissions, pluginPermissions);
}
