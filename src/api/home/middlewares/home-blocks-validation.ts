import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import type { DocumentMiddleware } from '../../../utils/document-write';

const HOME_UID = 'api::home.home';

const REQUIRED_BLOCKS: Record<string, string> = {
  'blocks.demo-steps': 'Demo steps',
  'blocks.capabilities': 'Capabilities',
  'blocks.use-cases': 'Use cases',
};

const TECH_STACK_BLOCK = 'blocks.tech-stack';

type Block = { __component?: string };
type TechStackBlockData = Block & {
  categories?: Array<{ items?: Array<{ simpleIcon?: string | null }> }>;
};

const assertSingleTechStack = (blocks: Block[]) => {
  const count = blocks.filter((block) => block?.__component === TECH_STACK_BLOCK).length;

  if (count > 1) {
    throw new errors.ValidationError(
      'Home can contain only one Tech stack block.',
    );
  }
};

const assertSimpleIconsExist = async (strapi: Core.Strapi, blocks: TechStackBlockData[]) => {
  const icons = strapi.plugin('simple-icons').service('icons');
  const unknown: string[] = [];

  for (const block of blocks) {
    if (block?.__component !== TECH_STACK_BLOCK) continue;

    for (const category of block.categories ?? []) {
      for (const item of category.items ?? []) {
        if (item.simpleIcon && !(await icons.find(item.simpleIcon))) {
          unknown.push(item.simpleIcon);
        }
      }
    }
  }

  if (unknown.length > 0) {
    throw new errors.ValidationError(
      `Unknown Simple Icon slug(s): ${unknown.join(', ')}. Find valid slugs at https://simpleicons.org.`,
    );
  }
};

const assertRequiredBlocks = (blocks: Block[], locale: string) => {
  const present = new Set(blocks.map((block) => block?.__component));
  const missing = Object.entries(REQUIRED_BLOCKS)
    .filter(([component]) => !present.has(component))
    .map(([, label]) => label);

  if (missing.length > 0) {
    throw new errors.ValidationError(
      `Home (${locale}) cannot be published without these blocks: ${missing.join(', ')}.`,
    );
  }
};

// Publish carries no data, so the draft being published is loaded and validated instead.
const loadDraftsToPublish = async (strapi: Core.Strapi, documentId: string, locale: unknown) => {
  let localeFilter: unknown;

  if (Array.isArray(locale)) {
    localeFilter = { $in: locale };
  } else if (typeof locale === 'string' && locale !== '*') {
    localeFilter = locale;
  } else if (locale === undefined) {
    localeFilter = await strapi.plugin('i18n').service('locales').getDefaultLocale();
  }

  return (await strapi.db.query(HOME_UID).findMany({
    where: {
      documentId,
      publishedAt: null,
      ...(localeFilter ? { locale: localeFilter } : {}),
    },
    populate: { blocks: true },
  })) as Array<{ locale: string; blocks?: Block[] }>;
};

export const createHomeBlocksValidationMiddleware =
  (strapi: Core.Strapi): DocumentMiddleware =>
  async (context, next) => {
    if (context.contentType?.uid !== HOME_UID) {
      return next();
    }

    const params = context.params as Record<string, unknown> | undefined;

    if (context.action === 'create' || context.action === 'update') {
      const blocks = (params?.data as { blocks?: unknown } | undefined)?.blocks;
      if (Array.isArray(blocks)) {
        assertSingleTechStack(blocks);
        await assertSimpleIconsExist(strapi, blocks as TechStackBlockData[]);
      }
    }

    if (context.action === 'publish' && typeof params?.documentId === 'string') {
      const drafts = await loadDraftsToPublish(strapi, params.documentId, params.locale);
      for (const draft of drafts) {
        const blocks = draft.blocks ?? [];
        assertSingleTechStack(blocks);
        assertRequiredBlocks(blocks, draft.locale);
      }
    }

    return next();
  };