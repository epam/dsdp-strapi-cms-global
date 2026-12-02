import type { Core } from '@strapi/strapi';
import { LOCALE_CODES, DEFAULT_LOCALE } from './_locales';

const DISPLAY_NAMES: Record<string, string> = {
  en: 'English',
  fr: 'French (fr)',
};

export default async function seedLocales(strapi: Core.Strapi): Promise<void> {
  const localeService = strapi.plugin('i18n').service('locales');
  const existing = await strapi.db.query('plugin::i18n.locale').findMany({});
  const existingCodes = new Set(existing.map((locale) => locale.code));

  let created = 0;
  for (const code of LOCALE_CODES) {
    if (existingCodes.has(code)) continue;

    await localeService.create({
      code,
      name: DISPLAY_NAMES[code] ?? code,
      isDefault: code === DEFAULT_LOCALE,
    });
    created++;
  }

  strapi.log.info(`[seed:locales] Created ${created}, skipped ${LOCALE_CODES.length - created} (already existed)`);
}
