import type { Core } from '@strapi/strapi';
import { seedI18nSingleType } from './_helpers';

const SERVICE_CATALOG_UID = 'api::service-catalog.service-catalog';

const CONTENT = {
  en: {
    title: 'Demo services',
    seeEventServicesCaption: 'See more services',
    availableServicesCaption: 'Available services',
    tabs: [
      { label: 'Business events', type: 'business-event' },
      { label: 'Categories', type: 'category' },
      { label: 'Providers', type: 'provider' },
    ],
  },
  fr: {
    title: 'Services de démonstration',
    seeEventServicesCaption: 'Voir plus de services',
    availableServicesCaption: 'Services disponibles',
    tabs: [
      { label: 'Événements métier', type: 'business-event' },
      { label: 'Catégories', type: 'category' },
      { label: 'Fournisseurs', type: 'provider' },
    ],
  },
};

export default async function seedServiceCatalog(strapi: Core.Strapi): Promise<void> {
  await seedI18nSingleType(strapi, SERVICE_CATALOG_UID, CONTENT, '[seed:service-catalog]');
}
