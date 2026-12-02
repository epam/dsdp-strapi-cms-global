import type { Core } from '@strapi/strapi';
import { wrapSeed } from '../database/seeds/_helpers';
import seedLocales from '../database/seeds/locales';
import seedPublicPermissions from '../database/seeds/public_permissions';
import seedHome from '../database/seeds/home';
import migratePopularToDemoSteps from '../database/seeds/home_demo_steps_migration';
import seedHeader from '../database/seeds/header';
import seedServiceCatalog from '../database/seeds/service_catalog';
import seedGlobalContentSetting from '../database/seeds/global_content_setting';
import seedTerms from '../database/seeds/terms';
import seedAbout from '../database/seeds/about';
import seedContactPage from '../database/seeds/contact_page';
import seedSignInModal from '../database/seeds/sign_in_modal';
import seedAiChat from '../database/seeds/ai_chat';
import seedAuthorPermissions from '../database/seeds/author_permissions';
import seedEditorPermissions from '../database/seeds/editor_permissions';
import seedViewerPermissions from '../database/seeds/viewer_permissions';
import seedExternalSyncApiToken from '../database/seeds/external_sync_api_token';
import seedRoleCatalog from '../database/seeds/role_catalog';
import seedCatalogDemoContent, { seedServiceCatalogWording } from '../database/seeds/catalog_demo_content';
import {
  assertServiceCatalogUidExists,
  serviceCatalogUniqueTabTypesMiddleware,
} from './api/service-catalog/middlewares/service-catalog-unique-tab-types';
import { createCatalogEntryLimitsMiddleware } from './api/service-catalog/middlewares/catalog-entry-limits';
import { createSearchIndexerMiddleware } from './api/search-indexer/middlewares/search-indexer';
import { createTagEventMiddleware } from './api/search-indexer/middlewares/tag-event';
import { createHomeBlocksValidationMiddleware } from './api/home/middlewares/home-blocks-validation';

const coreSeeds = [
  wrapSeed(seedLocales,              'locales', { runOnce: true }),
  wrapSeed(seedCatalogDemoContent,   'catalog-demo-content', { runOnce: true }),
  wrapSeed(seedHome,                 'home', { runOnce: true }),
  wrapSeed(seedHeader,               'header', { runOnce: true }),
  wrapSeed(seedServiceCatalog,       'service-catalog', { runOnce: true }),
  wrapSeed(seedGlobalContentSetting, 'global-content-setting', { runOnce: true }),
  wrapSeed(seedTerms,                'terms', { runOnce: true }),
  wrapSeed(seedAbout,                'about', { runOnce: true }),
  wrapSeed(seedContactPage,          'contact-page', { runOnce: true }),
  wrapSeed(seedSignInModal,          'sign-in-modal', { runOnce: true }),
  wrapSeed(seedAiChat,               'ai-chat', { runOnce: true }),
  wrapSeed(seedPublicPermissions,    'public-permissions'),
  wrapSeed(seedExternalSyncApiToken, 'external-sync-api-token'),
  wrapSeed(seedRoleCatalog,          'role-catalog', { runOnce: true }),
];

// Data migrations run even when seeds are disabled: they fix existing content, not demo data.
const dataMigrations = [
  wrapSeed(migratePopularToDemoSteps, 'home-demo-steps-migration', { runOnce: true }),
  wrapSeed(seedServiceCatalogWording, 'catalog-demo-wording', { runOnce: true }),
];

const permissionSeeds = [
  wrapSeed(seedAuthorPermissions,    'author-permissions'),
  wrapSeed(seedEditorPermissions,    'editor-permissions'),
  wrapSeed(seedViewerPermissions,    'viewer-permissions'),
];

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    assertServiceCatalogUidExists(strapi);
    strapi.documents.use(serviceCatalogUniqueTabTypesMiddleware);
    strapi.documents.use(createCatalogEntryLimitsMiddleware(strapi));
    strapi.documents.use(createSearchIndexerMiddleware(strapi));
    strapi.documents.use(createTagEventMiddleware(strapi));
    strapi.documents.use(createHomeBlocksValidationMiddleware(strapi));
  },

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    for (const migration of dataMigrations) {
      await migration(strapi);
    }

    if (process.env.SEED_DISABLED === 'true') {
      strapi.log.info('[bootstrap] All seeds disabled via SEED_DISABLED');
      return;
    }

    for (const seed of coreSeeds) {
      await seed(strapi);
    }

    if (process.env.SEED_PERMISSIONS_DISABLED === 'true') {
      strapi.log.info('[bootstrap] Permission seeds disabled via SEED_PERMISSIONS_DISABLED');
      return;
    }

    for (const seed of permissionSeeds) {
      await seed(strapi);
    }
  },
};
