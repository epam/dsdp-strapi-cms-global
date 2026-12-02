import type { Core } from '@strapi/strapi';

const UID = 'api::global-content-setting.global-content-setting';

/**
 * `global-content-setting` is not localized, so it's seeded once (not per
 * locale), empty. Default images need uploaded media, so they're left for
 * editors — drop files into `database/seeds/assets/` and attach them with
 * `uploadAsset` from `_helpers.ts` if you want them seeded.
 */
const DATA = {};

export default async function seedGlobalContentSetting(strapi: Core.Strapi): Promise<void> {
  const documents = strapi.documents(UID as any) as any;
  const existing = await documents.findFirst({});

  if (existing) {
    // Still ensure the document is published (content created but never published).
    await documents.publish({ documentId: existing.documentId });
    strapi.log.info('[seed:global-content-setting] Already seeded — ensured published');
    return;
  }

  const created = await documents.create({ data: DATA });
  await documents.publish({ documentId: created.documentId });
  strapi.log.info('[seed:global-content-setting] Created and published');
}
