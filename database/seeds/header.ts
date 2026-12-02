import type { Core } from '@strapi/strapi';
import { ensureAsset, seedI18nSingleType } from './_helpers';

const UID = 'api::header.header';

const CONTENT = {
  en: {
    signInLabel: 'SIGN IN',
    navigation: [
      { label: 'Home', link: '/', isExternal: false },
      { label: 'Demo services', link: '/service-catalog', isExternal: false },
      { label: 'Documentation', link: '/guides', isExternal: false },
      { label: 'Articles', link: '/articles', isExternal: false },
      { label: 'About us', link: '/about-us', isExternal: false },
    ],
  },
  fr: {
    signInLabel: 'SE CONNECTER',
    navigation: [
      { label: 'Accueil', link: '/', isExternal: false },
      { label: 'Services de démonstration', link: '/service-catalog', isExternal: false },
      { label: 'Documentation', link: '/guides', isExternal: false },
      { label: 'Articles', link: '/articles', isExternal: false },
      { label: 'À propos', link: '/about-us', isExternal: false },
    ],
  },
};

export default async function seedHeader(strapi: Core.Strapi): Promise<void> {
  const logo = await ensureAsset(strapi, 'header-logo.svg');
  const content = Object.fromEntries(
    Object.entries(CONTENT).map(([locale, data]) => [locale, { ...data, ...(logo && { logo }) }]),
  ) as Record<string, Record<string, unknown>>;

  await seedI18nSingleType(strapi, UID, content, '[seed:header]');
}
