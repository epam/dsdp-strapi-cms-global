import type { Core } from '@strapi/strapi';

/**
 * Declarative admin-role permission seeding: callers describe the desired
 * end state (which content types a role can read/create/update/delete/
 * publish, plus any plugin-level actions) and this engine diffs that against
 * what's actually granted, then grants/updates/revokes to converge — so
 * re-running a permission seed after the desired set changes also removes
 * what's no longer wanted, not just adds what's missing.
 */

export interface ContentTypePermissionSpec {
  uid: string;
  read?: boolean;
  create?: boolean;
  update?: boolean;
  delete?: boolean;
  publish?: boolean;
}

export interface PluginActionSpec {
  action: string;
  conditions?: string[];
}

type DesiredPermission = {
  action: string;
  subject: string | null;
  properties: Record<string, unknown>;
  conditions: string[];
};

const CONTENT_MANAGER_ACTION_PREFIX = 'plugin::content-manager.explorer';

async function activeLocaleCodes(strapi: Core.Strapi): Promise<string[]> {
  const rows = (await strapi.db.query('plugin::i18n.locale').findMany({})) as Array<{ code: string }>;
  return rows.map((row) => row.code);
}

function propertiesFor(strapi: Core.Strapi, uid: string, locales: string[]): Record<string, unknown> {
  const { getNestedFields } = strapi.service('admin::content-type') as any;
  const fields: string[] = getNestedFields(strapi.contentTypes[uid as any], { components: strapi.components });
  const isLocalized = (strapi.contentType(uid as any) as any)?.pluginOptions?.i18n?.localized === true;

  return {
    ...(fields.length > 0 ? { fields } : {}),
    ...(isLocalized && locales.length > 0 ? { locales } : {}),
  };
}

function toDesiredContentPermissions(
  strapi: Core.Strapi,
  specs: ContentTypePermissionSpec[],
  locales: string[],
  updateConditions: string[],
): DesiredPermission[] {
  const permissions: DesiredPermission[] = [];

  for (const spec of specs) {
    const properties = propertiesFor(strapi, spec.uid, locales);
    const grantedActions = (['read', 'create', 'update', 'delete', 'publish'] as const).filter((action) => spec[action]);

    for (const action of grantedActions) {
      permissions.push({
        action: `${CONTENT_MANAGER_ACTION_PREFIX}.${action}`,
        subject: spec.uid,
        properties,
        conditions: action === 'update' ? updateConditions : [],
      });
    }
  }

  return permissions;
}

function toDesiredPluginPermissions(specs: PluginActionSpec[]): DesiredPermission[] {
  return specs.map((spec) => ({ action: spec.action, subject: null, properties: {}, conditions: spec.conditions ?? [] }));
}

const permissionKey = (action: string, subject: string | null) => `${action}::${subject ?? ''}`;
const normalizedList = (values?: unknown): string => (Array.isArray(values) ? [...values].sort().join('\u0000') : '');

const sameShape = (a: Record<string, unknown>, b: Record<string, unknown>): boolean =>
  normalizedList(a.fields) === normalizedList(b.fields) && normalizedList(a.locales) === normalizedList(b.locales);

export async function seedRolePermissions(
  strapi: Core.Strapi,
  roleCode: string,
  roleFallbackName: string,
  contentPermissions: ContentTypePermissionSpec[],
  pluginPermissions: PluginActionSpec[],
  options?: { updateConditions?: string[] },
): Promise<void> {
  const role =
    (await strapi.db.query('admin::role').findOne({ where: { code: roleCode } })) ??
    (await strapi.db.query('admin::role').findOne({ where: { name: roleFallbackName } }));

  if (!role) {
    strapi.log.warn(`[seed:role-permissions] Admin role "${roleFallbackName}" not found — skipping`);
    return;
  }

  const locales = await activeLocaleCodes(strapi);
  const updateConditions = options?.updateConditions ?? ['admin::is-creator'];
  const desired = [
    ...toDesiredContentPermissions(strapi, contentPermissions, locales, updateConditions),
    ...toDesiredPluginPermissions(pluginPermissions),
  ];

  const existing = await strapi.db.query('admin::permission').findMany({ where: { role: role.id } });
  const existingByKey = new Map(existing.map((permission) => [permissionKey(permission.action, permission.subject), permission]));
  const desiredKeys = new Set(desired.map((permission) => permissionKey(permission.action, permission.subject)));

  let granted = 0;
  let updated = 0;
  let revoked = 0;

  for (const permission of desired) {
    const match = existingByKey.get(permissionKey(permission.action, permission.subject));

    if (!match) {
      await strapi.db.query('admin::permission').create({
        data: { ...permission, role: role.id },
      });
      granted++;
      continue;
    }

    const isStale =
      !sameShape(match.properties ?? {}, permission.properties) ||
      normalizedList(match.conditions) !== normalizedList(permission.conditions);

    if (isStale) {
      await strapi.db.query('admin::permission').update({
        where: { id: match.id },
        data: { properties: permission.properties, conditions: permission.conditions },
      });
      updated++;
    }
  }

  for (const permission of existing) {
    if (!desiredKeys.has(permissionKey(permission.action, permission.subject))) {
      await strapi.db.query('admin::permission').delete({ where: { id: permission.id } });
      revoked++;
    }
  }

  if (granted || updated || revoked) {
    strapi.log.info(`[seed:role-permissions:${roleCode}] Granted ${granted}, updated ${updated}, revoked ${revoked}`);
  } else {
    strapi.log.info(`[seed:role-permissions:${roleCode}] All permissions already correct`);
  }
}
