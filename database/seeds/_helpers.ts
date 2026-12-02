import type { Core } from '@strapi/strapi';
import path from 'node:path';
import fs from 'node:fs';
import { LOCALE_CODES, DEFAULT_LOCALE, type LocalizedContent } from './_locales';

// ─── uploadAsset ────────────────────────────────────────────────────────────

/**
 * Uploads a file from `database/seeds/assets/` through Strapi's upload
 * plugin. Returns null (and logs a warning) if the asset isn't on disk —
 * callers decide whether that's fatal.
 */
export async function uploadAsset(
  strapi: Core.Strapi,
  filename: string,
  mimeType: string,
): Promise<{ id: number; url: string } | null> {
  const filePath = path.join(process.cwd(), 'database/seeds/assets', filename);

  if (!fs.existsSync(filePath)) {
    strapi.log.warn(`[seed:helpers] Asset "${filename}" not found at ${filePath} — skipping upload`);
    return null;
  }

  const { size } = fs.statSync(filePath);
  const [uploaded] = await strapi.plugin('upload').service('upload').upload({
    data: {},
    files: { filepath: filePath, originalFilename: filename, mimetype: mimeType, size },
  });

  return uploaded ? { id: uploaded.id, url: uploaded.url } : null;
}

// ─── ensureAsset ────────────────────────────────────────────────────────────

const MIME_BY_EXTENSION: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
};

/**
 * Returns the id of a file in the media library, uploading it from
 * `database/seeds/assets/` first when no file with that name exists yet.
 * Safe to call on every run: an already-uploaded asset is reused, never duplicated.
 */
export async function ensureAsset(strapi: Core.Strapi, filename: string): Promise<number | null> {
  const existing = await strapi.db.query('plugin::upload.file').findOne({ where: { name: filename } });
  if (existing) return existing.id;

  const mimeType = MIME_BY_EXTENSION[path.extname(filename).toLowerCase()];
  if (!mimeType) {
    strapi.log.warn(`[seed:helpers] No MIME type known for asset "${filename}" — skipping`);
    return null;
  }

  const uploaded = await uploadAsset(strapi, filename, mimeType);
  return uploaded ? uploaded.id : null;
}

// ─── seedI18nCollection ─────────────────────────────────────────────────────

export interface I18nRecord {
  content: LocalizedContent<Record<string, unknown>>;
  assetFilename?: string;
  assetMimeType?: string;
}

const assetMimeType = ({ assetFilename = '', assetMimeType: explicit }: I18nRecord): string =>
  explicit ?? MIME_BY_EXTENSION[path.extname(assetFilename).toLowerCase()] ?? 'image/png';

/**
 * Idempotent seed for a localized collection-type entry, across every locale
 * in `LOCALE_CODES`:
 * - looks the record up by `idField` in the default locale;
 * - uploads `assetFilename` into the `logo` field once, when present and empty;
 * - fills in any locale missing from the document, scoped by `documentId`
 *   (never by the id field's value, which may differ per locale);
 * - publishes when the content type has draft/publish enabled.
 */
export async function seedI18nCollection(
  strapi: Core.Strapi,
  uid: string,
  idField: string,
  records: I18nRecord[],
  logPrefix: string,
): Promise<void> {
  const canPublish = (strapi.contentType(uid as any) as any)?.options?.draftAndPublish === true;
  let created = 0;
  let skipped = 0;

  for (const record of records) {
    const idValue = record.content[DEFAULT_LOCALE]?.[idField];

    try {
      let base = await (strapi.documents(uid as any) as any).findFirst({
        locale: DEFAULT_LOCALE,
        filters: { [idField]: idValue } as any,
        ...(record.assetFilename ? { populate: { logo: true } } : {}),
      });

      if (!base) {
        const logoId = record.assetFilename
          ? (await uploadAsset(strapi, record.assetFilename, assetMimeType(record)))?.id
          : undefined;

        base = await (strapi.documents(uid as any) as any).create({
          data: { ...record.content[DEFAULT_LOCALE], ...(logoId !== undefined ? { logo: logoId } : {}) },
          locale: DEFAULT_LOCALE,
        });
        created++;
      } else {
        if (record.assetFilename && !base.logo) {
          const file = await uploadAsset(strapi, record.assetFilename, assetMimeType(record));
          if (file) {
            await (strapi.documents(uid as any) as any).update({
              documentId: base.documentId,
              locale: DEFAULT_LOCALE,
              data: { logo: file.id },
            });
          }
        }
        skipped++;
      }

      for (const locale of LOCALE_CODES) {
        if (locale === DEFAULT_LOCALE) continue;
        const localeContent = record.content[locale];
        if (!localeContent) continue;

        const existsInLocale = await (strapi.documents(uid as any) as any).findFirst({
          locale,
          filters: { documentId: base.documentId } as any,
        });

        if (!existsInLocale) {
          await (strapi.documents(uid as any) as any).update({
            documentId: base.documentId,
            locale,
            data: localeContent,
          });
        }
      }

      if (canPublish) {
        await (strapi.documents(uid as any) as any).publish({ documentId: base.documentId, locale: '*' });
      }
    } catch (err: any) {
      const hint = err?.message?.toLowerCase?.().includes('unique')
        ? ' — check for an orphaned locale row (delete the whole document, not a single locale)'
        : '';
      strapi.log.warn(`${logPrefix} Skipping record "${String(idValue)}": ${err?.message ?? err}${hint}`);
    }
  }

  strapi.log.info(`${logPrefix} Created ${created}, skipped ${skipped} (already existed)`);
}

// ─── seedI18nSingleType ─────────────────────────────────────────────────────

/**
 * Idempotent seed for a localized single type across every locale in
 * `LOCALE_CODES`. `isSeeded` lets a caller skip a locale that's already been
 * hand-edited; everything else is created/updated and then published.
 */
export async function seedI18nSingleType(
  strapi: Core.Strapi,
  uid: string,
  content: LocalizedContent<Record<string, unknown>>,
  logPrefix: string,
  options?: { populate?: Record<string, unknown>; isSeeded?: (existing: any, locale: string) => boolean },
): Promise<void> {
  const isSeeded = options?.isSeeded ?? ((existing: any) => Boolean(existing));
  const documentIds = new Set<string>();
  let touched = 0;

  for (const locale of LOCALE_CODES) {
    const data = content[locale];
    if (!data) continue;

    const existing = await (strapi.documents(uid as any) as any).findFirst({
      locale,
      ...(options?.populate ? { populate: options.populate } : {}),
    });

    if (existing && isSeeded(existing, locale)) {
      documentIds.add(existing.documentId);
      continue;
    }

    if (existing) {
      await (strapi.documents(uid as any) as any).update({ documentId: existing.documentId, locale, data });
      documentIds.add(existing.documentId);
    } else if (documentIds.size > 0) {
      await (strapi.documents(uid as any) as any).update({ documentId: [...documentIds][0], locale, data });
    } else {
      const createdDoc = await (strapi.documents(uid as any) as any).create({ data, locale });
      documentIds.add(createdDoc.documentId);
    }
    touched++;
  }

  if (documentIds.size > 1) {
    strapi.log.warn(`${logPrefix} Found ${documentIds.size} separate documents for a single type — publishing all.`);
  }

  for (const documentId of documentIds) {
    await (strapi.documents(uid as any) as any).publish({ documentId, locale: '*' });
  }

  strapi.log.info(
    touched > 0 ? `${logPrefix} Updated ${touched} locale(s), published` : `${logPrefix} Already seeded — ensured published`,
  );
}

// ─── wrapSeed ───────────────────────────────────────────────────────────────

/**
 * Wraps a seed so a failure logs and moves on instead of aborting the rest
 * of bootstrap. `runOnce` persists completion in the core store, so a seed
 * meant as a one-time fixture doesn't re-run (and potentially fight hand
 * edits) on every restart.
 */
export function wrapSeed(
  fn: (strapi: Core.Strapi) => Promise<void>,
  label: string,
  options?: { runOnce?: boolean },
): (strapi: Core.Strapi) => Promise<void> {
  return async (strapi: Core.Strapi) => {
    const store = strapi.store({ type: 'core', name: 'seeds' });
    const storeKey = `completed_${label}`;

    if (options?.runOnce && (await store.get({ key: storeKey }))) {
      return;
    }

    try {
      await fn(strapi);
      if (options?.runOnce) {
        await store.set({ key: storeKey, value: true });
      }
    } catch (err: any) {
      strapi.log.error(`[bootstrap] Seed "${label}" failed: ${err?.message ?? err}`);
    }
  };
}
