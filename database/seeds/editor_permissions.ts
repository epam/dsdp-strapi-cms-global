import type { Core } from '@strapi/strapi';
import { seedRolePermissions, type ContentTypePermissionSpec, type PluginActionSpec } from './_admin_permission_engine';

/** Editors manage all editorial and catalog content, including publishing. */
const contentPermissions: ContentTypePermissionSpec[] = [
  { uid: 'api::article.article', read: true, create: true, update: true, delete: true, publish: true },
  { uid: 'api::guide.guide', read: true, create: true, update: true, delete: true, publish: true },
  { uid: 'api::adaptive-card.adaptive-card', read: true, create: true, update: true, delete: true, publish: true },
  { uid: 'api::business-event.business-event', read: true, create: true, update: true, delete: true, publish: true },
  { uid: 'api::category.category', read: true, create: true, update: true, delete: true },
  { uid: 'api::news-author.news-author', read: true, create: true, update: true, delete: true, publish: true },
  { uid: 'api::provider.provider', read: true, create: true, update: true, delete: true, publish: true },
  { uid: 'api::service.service', read: true, create: true, update: true, delete: true, publish: true },
  { uid: 'api::tag.tag', read: true, create: true, update: true, delete: true },
  // Fixed catalog: read-only, so it can populate the Service "roles" picker.
  { uid: 'api::role.role', read: true },
  { uid: 'api::about.about', read: true, create: true, update: true, publish: true },
  { uid: 'api::footer.footer', read: true, create: true, update: true, publish: true },
  { uid: 'api::header.header', read: true, create: true, update: true, publish: true },
  { uid: 'api::home.home', read: true, create: true, update: true, publish: true },
  { uid: 'api::global-content-setting.global-content-setting', read: true, create: true, update: true, publish: true },
  { uid: 'api::service-catalog.service-catalog', read: true, create: true, update: true, publish: true },
  { uid: 'api::my-data.my-data', read: true, create: true, update: true, publish: true },
  { uid: 'api::terms.terms', read: true, create: true, update: true, publish: true },
  { uid: 'api::contact-page.contact-page', read: true, create: true, update: true, publish: true },
  { uid: 'api::ai-chat.ai-chat', read: true, create: true, update: true, publish: true },
  { uid: 'api::sign-in-modal.sign-in-modal', read: true, create: true, update: true, publish: true },
];

const pluginPermissions: PluginActionSpec[] = [{ action: 'plugin::content-manager.collection-types.configure-view' }];

export default async function seedEditorPermissions(strapi: Core.Strapi): Promise<void> {
  await seedRolePermissions(strapi, 'strapi-editor', 'Editor', contentPermissions, pluginPermissions);
}
