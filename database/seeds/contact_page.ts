import type { Core } from '@strapi/strapi';
import { seedI18nSingleType } from './_helpers';

const UID = 'api::contact-page.contact-page';

const CONTENT = {
  en: {
    pageHeading: 'Contact us',
    consentText: 'I accept the terms related to the application.',
  },
  fr: {
    pageHeading: 'Contactez-nous',
    consentText: "J'accepte les conditions relatives à la demande.",
  },
};

export default async function seedContactPage(strapi: Core.Strapi): Promise<void> {
  await seedI18nSingleType(strapi, UID, CONTENT, '[seed:contact-page]');
}
