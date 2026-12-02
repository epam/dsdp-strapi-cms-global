import type { Core } from '@strapi/strapi';
import { seedRolePermissions, type ContentTypePermissionSpec, type PluginActionSpec } from './_admin_permission_engine';

/**
 * Authors draft their own articles/guides but can't publish or delete —
 * an editor reviews and publishes. They get read-only access to everything
 * else needed to fill out a form (categories, tags, service/provider info).
 */
const contentPermissions: ContentTypePermissionSpec[] = [
  { uid: 'api::article.article', read: true, create: true, update: true },
  { uid: 'api::guide.guide', read: true, create: true, update: true },
  { uid: 'api::category.category', read: true },
  { uid: 'api::tag.tag', read: true, create: true },
  { uid: 'api::news-author.news-author', read: true },
  { uid: 'api::provider.provider', read: true },
  { uid: 'api::service.service', read: true },
  { uid: 'api::business-event.business-event', read: true },
  { uid: 'api::role.role', read: true },
];

const pluginPermissions: PluginActionSpec[] = [];

export default async function seedAuthorPermissions(strapi: Core.Strapi): Promise<void> {
  await seedRolePermissions(strapi, 'strapi-author', 'Author', contentPermissions, pluginPermissions, {
    updateConditions: ['admin::is-creator'],
  });
}
