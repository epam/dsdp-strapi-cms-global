import type { Core } from '@strapi/strapi';
import { ensureAsset, seedI18nCollection, type I18nRecord } from './_helpers';
import { DEFAULT_LOCALE } from './_locales';

const BUSINESS_EVENT_UID = 'api::business-event.business-event';
const CATEGORY_UID = 'api::category.category';
const PROVIDER_UID = 'api::provider.provider';
const SERVICE_UID = 'api::service.service';
const SERVICE_CATALOG_UID = 'api::service-catalog.service-catalog';

const bullets = (values: string[]) => values.map((value) => ({ value }));

// Content of the "Demo services" mockups (MDTUDDMI-6290). The mockups are English; French copies exist only for
// the entities the home demo steps are attached to.
const BUSINESS_EVENTS: I18nRecord[] = [
  {
    assetFilename: 'catalog-event-1.jpg',
    content: {
      en: {
        order: 1,
        name: 'Starting to work with DRDP',
        description: 'First-time trial of the DRDP platform. Create a citizen account in the demo environment, get an '
          + 'overview of DRDP capabilities as a downloadable excerpt, and prepare for hands-on exploration. '
          + 'All happens without an EPAM sales conversation — self-service from day one.',
        bulletPoints: bullets([
          'Fast citizen onboarding with account credentials by email',
          'Downloadable overview and capabilities excerpt',
          'English content managed via headless CMS without redeploys',
        ]),
      },
      // The home demo steps are attached to this event in every locale, so it needs a copy in each.
      fr: {
        order: 1,
        name: 'Démarrer avec DRDP',
        description: 'Premier essai de la plateforme DRDP. Créez un compte citoyen dans l’environnement de '
          + 'démonstration, obtenez un aperçu des capacités de DRDP sous forme d’extrait téléchargeable et '
          + 'préparez votre exploration. Tout se fait sans échange commercial avec EPAM — en libre-service dès le premier jour.',
        bulletPoints: bullets([
          'Intégration rapide du citoyen, identifiants envoyés par e-mail',
          'Aperçu téléchargeable et extrait des capacités',
          'Contenu géré via un CMS headless, sans redéploiement',
        ]),
      },
    },
  },
  {
    assetFilename: 'catalog-event-2.jpg',
    content: {
      en: {
        order: 2,
        name: 'Trying DRDP end-to-end on a live demo service',
        description: 'Walk through the complete citizen-to-document journey on a simplified sample service. You can '
          + 'also book a live guided demo session (group or individual) with EPAM experts if you prefer being '
          + 'walked through the platform.',
        bulletPoints: bullets([
          'A simplified sample service with a single officer role',
          'Sandbox payment demonstrating the full pay-and-approve loop',
          'Group and individual demo-session slots with experts',
        ]),
      },
    },
  },
  {
    assetFilename: 'catalog-event-3.jpg',
    content: {
      en: {
        order: 3,
        name: 'Extending access and managing my demo account',
        description: 'Once the citizen part is explored, request an additional role — Demo Officer — to see the '
          + 'officer cabinet from the inside (information-system management, reports, extracts, integrations). '
          + 'Manage or delete your own demo data at any time — full transparency by design.',
        bulletPoints: bullets([
          'One additional service grants officer-portal access with its own separate BPs',
          'Full view of all data DRDP holds about you',
          'Right-to-be-forgotten: delete your account and demo data',
        ]),
      },
    },
  },
];

const CATEGORIES: Array<{ name: string; image: string; fr?: string }> = [
  // same picture as the event of the same topic
  { name: 'Getting started', image: 'catalog-event-1.jpg', fr: 'Pour commencer' },
  { name: 'Try the platform', image: 'catalog-category-2.jpg' },
  { name: 'Officer role', image: 'catalog-category-3.jpg' },
  { name: 'Your data', image: 'catalog-category-4.jpg' },
];

const PROVIDERS: I18nRecord[] = [
  {
    assetFilename: 'catalog-provider-1.jpg',
    content: {
      en: {
        name: 'DRDP Platform Team (EPAM)',
        description: 'The EPAM team that develops and maintains the DRDP platform. Owns platform onboarding, product '
          + 'overview materials, live demo sessions, and the granting of extended demo roles such as Officer Portal '
          + 'access. Publishes and updates portal content — descriptions, guides and articles — through a headless '
          + 'CMS, without redeploys.',
      },
      fr: {
        name: 'Équipe plateforme DRDP (EPAM)',
        description: 'L’équipe EPAM qui développe et maintient la plateforme DRDP. Responsable de l’accueil sur la '
          + 'plateforme, des supports de présentation, des sessions de démonstration en direct et de l’octroi des '
          + 'rôles de démonstration étendus, comme l’accès au portail agent. Publie et met à jour le contenu du '
          + 'portail — descriptions, guides et articles — via un CMS headless, sans redéploiement.',
      },
    },
  },
  {
    assetFilename: 'catalog-provider-2.jpg',
    content: {
      en: {
        name: 'DRDP Trust Center',
        description: 'Responsible for personal-data handling within the DRDP demo environment. Operates the sample '
          + 'citizen service used to demonstrate the full life-cycle of a service (Pet Registration and Electronic '
          + 'Pet Passport), and provides the tools to view or delete personal data on user request.',
      },
    },
  },
];

const PLATFORM_TEAM = 'DRDP Platform Team (EPAM)';

interface CatalogService {
  title: string;
  description: string;
  cost?: string;
  processingTime?: string;
  icon: string;
  event: string;
  provider: string;
  categories: string[];
}

const SERVICES: CatalogService[] = [
  {
    title: 'Sample citizen service: Pet Registration and Electronic Pet Passport',
    description: 'First-time trial of the DRDP platform. Create a citizen account in the demo environment, get an '
      + 'overview of DRDP capabilities as a downloadable excerpt, and prepare for hands-on exploration. All happens '
      + 'without an EPAM sales conversation — self-service from day one.',
    cost: '10/50 accounting units',
    processingTime: 'immediately after the registrar',
    icon: 'catalog-service-1.jpg',
    event: 'Trying DRDP end-to-end on a live demo service',
    provider: PLATFORM_TEAM,
    categories: ['Try the platform'],
  },
  {
    title: 'Book a DRDP demo session',
    description: 'Submit a request for a live DRDP demo session — a meeting with EPAM’s architects, technical '
      + 'specialists and/or management — to explore how DRDP addresses your business challenges.',
    cost: '10/50 accounting units',
    processingTime: '5–10 business days',
    icon: 'catalog-service-2.jpg',
    event: 'Trying DRDP end-to-end on a live demo service',
    provider: PLATFORM_TEAM,
    categories: ['Try the platform'],
  },
  {
    title: 'Request demo access to Officer Portal',
    description: 'A citizen-initiated request that unlocks the officer side of DRDP. The user provides a short '
      + 'justification (role and intent). Upon approval, the DRDP team grants an additional role — Demo Officer — '
      + 'and provides a link to the officer cabinet.',
    cost: '10/50 accounting units',
    processingTime: '5–10 business days',
    icon: 'catalog-service-3.jpg',
    event: 'Extending access and managing my demo account',
    provider: PLATFORM_TEAM,
    categories: ['Officer role'],
  },
  // The two below have no mockup of their own: they exist so that every event, category and provider has a service.
  {
    title: 'Create a demo citizen account',
    description: 'Register with your email to get a citizen account in the demo environment and start exploring '
      + 'the platform.',
    cost: 'Free',
    processingTime: 'immediately',
    icon: 'catalog-event-1.jpg',
    event: 'Starting to work with DRDP',
    provider: PLATFORM_TEAM,
    categories: ['Getting started'],
  },
  {
    title: 'View and delete my demo data',
    description: 'See everything DRDP holds about you and delete your demo account and data at any time.',
    cost: 'Free',
    processingTime: 'immediately',
    icon: 'catalog-category-4.jpg',
    event: 'Extending access and managing my demo account',
    provider: 'DRDP Trust Center',
    categories: ['Your data'],
  },
];

const findDocumentId = async (strapi: Core.Strapi, uid: string, field: string, value: string): Promise<string> => {
  const found = await (strapi.documents(uid as any) as any).findFirst({
    locale: DEFAULT_LOCALE,
    filters: { [field]: value },
  });
  if (!found) throw new Error(`"${value}" was not found for ${uid}`);
  return found.documentId;
};

const seedCategories = async (strapi: Core.Strapi): Promise<void> => {
  const records: I18nRecord[] = CATEGORIES.map(({ name, fr }) => ({
    content: { en: { name }, ...(fr ? { fr: { name: fr } } : {}) },
  }));
  await seedI18nCollection(strapi, CATEGORY_UID, 'name', records, '[seed:catalog-demo:categories]');

  const documents = strapi.documents(CATEGORY_UID as any) as any;
  for (const { name, image } of CATEGORIES) {
    const existing = await documents.findFirst({ locale: DEFAULT_LOCALE, filters: { name }, populate: { image: true } });
    const imageId = existing && !existing.image ? await ensureAsset(strapi, image) : null;
    if (imageId) {
      await documents.update({ documentId: existing.documentId, locale: DEFAULT_LOCALE, data: { image: imageId } });
    }
  }
};

const seedServices = async (strapi: Core.Strapi): Promise<void> => {
  const documents = strapi.documents(SERVICE_UID as any) as any;
  let created = 0;

  for (const service of SERVICES) {
    const exists = await documents.findFirst({ locale: DEFAULT_LOCALE, filters: { title: service.title } });
    if (exists) continue;

    const iconId = await ensureAsset(strapi, service.icon);
    const document = await documents.create({
      locale: DEFAULT_LOCALE,
      data: {
        title: service.title,
        description: service.description,
        // the detail page intro; the demo services reuse their card text
        intro: service.description,
        cost: service.cost,
        processingTime: service.processingTime,
        generallyAvailable: true,
        ...(iconId ? { icon: iconId } : {}),
        businessEvent: await findDocumentId(strapi, BUSINESS_EVENT_UID, 'name', service.event),
        provider: await findDocumentId(strapi, PROVIDER_UID, 'name', service.provider),
        categories: await Promise.all(
          service.categories.map((name) => findDocumentId(strapi, CATEGORY_UID, 'name', name)),
        ),
      },
    });
    await documents.publish({ documentId: document.documentId, locale: '*' });
    created++;
  }

  strapi.log.info(`[seed:catalog-demo:services] Created ${created}, skipped ${SERVICES.length - created}`);
};

const TAB_LABELS: Record<string, string> = {
  'business-event': 'Business events',
  category: 'Categories',
  provider: 'Providers',
};

// Brings the catalog single type to the "Demo services" wording. Only generic or empty values are replaced,
// so anything an editor has written is kept.
export async function seedServiceCatalogWording(strapi: Core.Strapi): Promise<void> {
  const documents = strapi.documents(SERVICE_CATALOG_UID as any) as any;
  const catalog = await documents.findFirst({ locale: DEFAULT_LOCALE, populate: { tabs: true } });
  if (!catalog) return;

  const tabsAreLabelled = (catalog.tabs ?? []).length === 3
    && catalog.tabs.every((tab: { label: string | null }) => Boolean(tab.label));
  const isGenericTitle = ['Service Catalog', 'Services'].includes(catalog.title);
  await documents.update({
    documentId: catalog.documentId,
    locale: DEFAULT_LOCALE,
    data: {
      ...(isGenericTitle ? { title: 'Demo services' } : {}),
      seeEventServicesCaption: catalog.seeEventServicesCaption ?? 'See more services',
      availableServicesCaption: catalog.availableServicesCaption ?? 'Available services',
      ...(tabsAreLabelled ? {} : {
        tabs: Object.entries(TAB_LABELS).map(([type, label]) => ({ type, label })),
      }),
    },
  });
  // English only: other locales of the catalog may still be incomplete drafts that cannot be published.
  await documents.publish({ documentId: catalog.documentId, locale: DEFAULT_LOCALE });
}

export default async function seedCatalogDemoContent(strapi: Core.Strapi): Promise<void> {
  await seedI18nCollection(strapi, BUSINESS_EVENT_UID, 'name', BUSINESS_EVENTS, '[seed:catalog-demo:events]');
  await seedCategories(strapi);
  await seedI18nCollection(strapi, PROVIDER_UID, 'name', PROVIDERS, '[seed:catalog-demo:providers]');
  await seedServices(strapi);
}
