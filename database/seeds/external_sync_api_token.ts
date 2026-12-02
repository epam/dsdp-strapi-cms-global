import type { Core } from '@strapi/strapi';

/**
 * Provisions a stable API token for an external system that needs to read
 * and update services — e.g. a scheduled job that syncs role eligibility
 * from an upstream source of truth into the `service.roles` relation.
 *
 * The token's value isn't generated here: it should come from whatever
 * secrets manager you already use (Vault, SOPS, a cloud secret store, …),
 * delivered to both sides out of band, and passed into Strapi via
 * `EXTERNAL_SYNC_API_TOKEN`. Seeding its hash means the token survives a
 * database recreation without a manual re-provisioning step.
 */

const TOKEN_NAME = 'external-sync-client';
const TOKEN_DESCRIPTION =
  'Grants an external sync job read/update access to services. Managed by the '
  + 'external_sync_api_token seed — manual edits are overwritten on restart.';
const TOKEN_PERMISSIONS = ['api::service.service.find', 'api::service.service.findOne', 'api::service.service.update'];
const MIN_TOKEN_LENGTH = 32;

const tryEncrypt = (strapi: Core.Strapi, accessKey: string): string | null => {
  // Only powers the admin UI's "view token" button; the token itself works
  // without ENCRYPTION_KEY configured.
  try {
    return strapi.service('admin::encryption').encrypt(accessKey) ?? null;
  } catch {
    return null;
  }
};

export default async function seedExternalSyncApiToken(strapi: Core.Strapi): Promise<void> {
  const accessKey = process.env.EXTERNAL_SYNC_API_TOKEN;

  if (!accessKey) {
    strapi.log.info('[seed:external-sync-api-token] EXTERNAL_SYNC_API_TOKEN not set — skipping');
    return;
  }
  if (accessKey.length < MIN_TOKEN_LENGTH) {
    strapi.log.warn(`[seed:external-sync-api-token] EXTERNAL_SYNC_API_TOKEN must be at least ${MIN_TOKEN_LENGTH} characters — skipping`);
    return;
  }

  const apiTokenService = strapi.service('admin::api-token');
  const hashedKey = apiTokenService.hash(accessKey);
  const existing = await strapi.db.query('admin::api-token').findOne({ where: { name: TOKEN_NAME }, populate: ['permissions'] });

  if (!existing) {
    const created = await apiTokenService.create({
      name: TOKEN_NAME,
      description: TOKEN_DESCRIPTION,
      type: 'custom',
      permissions: TOKEN_PERMISSIONS,
      lifespan: null,
    });
    await strapi.db.query('admin::api-token').update({
      where: { id: created.id },
      data: { accessKey: hashedKey, encryptedKey: tryEncrypt(strapi, accessKey) },
    });
    strapi.log.info(`[seed:external-sync-api-token] Created API token "${TOKEN_NAME}"`);
    return;
  }

  let changed = false;

  if (existing.accessKey !== hashedKey || existing.expiresAt !== null) {
    await strapi.db.query('admin::api-token').update({
      where: { id: existing.id },
      data: { accessKey: hashedKey, encryptedKey: tryEncrypt(strapi, accessKey), lifespan: null, expiresAt: null },
    });
    changed = true;
  }

  const currentActions = (existing.permissions ?? []).map((permission: { action: string }) => permission.action);
  const inSync =
    existing.type === 'custom' &&
    currentActions.length === TOKEN_PERMISSIONS.length &&
    TOKEN_PERMISSIONS.every((action) => currentActions.includes(action));

  if (!inSync) {
    await apiTokenService.update(existing.id, { type: 'custom', permissions: TOKEN_PERMISSIONS });
    changed = true;
  }

  strapi.log.info(
    changed
      ? `[seed:external-sync-api-token] Re-synced API token "${TOKEN_NAME}"`
      : `[seed:external-sync-api-token] API token "${TOKEN_NAME}" already up to date`,
  );
}
