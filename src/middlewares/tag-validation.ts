import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import { onDocumentWrite, type DocumentMiddleware } from '../utils/document-write';

/**
 * Document-service middleware for the Tag rules that the schema cannot express.
 *
 * Structural rules live in the schema (`src/api/tag/content-types/tag/schema.json`
 * and `src/components/tag/synonym.json`): required, 3–25 length, 1–10 synonyms,
 * and a regex rejecting values with no letters (e.g. "321321"). This middleware
 * only covers what the schema cannot:
 *
 * - trims name and synonym values so leading/trailing whitespace is ignored;
 * - enforces case-insensitive name uniqueness per locale (schema `unique` is
 *   case-sensitive);
 * - drops case-insensitive duplicate synonyms within a tag.
 *
 * Trimming runs before `next()`, so the schema validators (length, regex) see
 * the normalized values.
 */

const TAG_UID = 'api::tag.tag';

type SynonymInput = { value?: unknown } & Record<string, unknown>;

const normalizeName = (data: Record<string, unknown>): string | undefined => {
  if (typeof data.name !== 'string') {
    return undefined;
  }
  const name = data.name.trim();
  data.name = name;
  return name;
};

const normalizeSynonyms = (data: Record<string, unknown>): void => {
  if (!Array.isArray(data.synonyms)) {
    return;
  }

  const seen = new Set<string>();
  for (const synonym of data.synonyms as SynonymInput[]) {
    if (!synonym || typeof synonym.value !== 'string') {
      continue;
    }
    const value = synonym.value.trim();
    const folded = value.toLowerCase();
    if (seen.has(folded)) {
      throw new errors.ValidationError(
        `Synonym "${value}" is duplicated within the tag (comparison is case-insensitive).`,
      );
    }
    seen.add(folded);
    synonym.value = value;
  }
};

/**
 * `'*'` is a cross-locale wildcard, not a concrete locale (see the same
 * convention in `tag-indexer.ts`) — passing it straight to `findMany({ locale })`
 * would check name uniqueness across every locale instead of the tag's own,
 * so it resolves to the default locale exactly like an omitted one.
 */
const resolveLocale = async (strapi: Core.Strapi, locale: string | undefined): Promise<string> =>
  locale && locale !== '*'
    ? locale
    : strapi.plugin('i18n').service('locales').getDefaultLocale();

const assertNameUniqueInLocale = async (
  strapi: Core.Strapi,
  name: string,
  locale: string,
  currentDocumentId: string | undefined,
): Promise<void> => {
  const clashes = (await strapi.documents(TAG_UID).findMany({
    locale,
    filters: { name: { $eqi: name } },
    fields: ['name'],
  })) as unknown as Array<{ documentId: string; name: string }>;

  const conflict = clashes.find((tag) => tag.documentId !== currentDocumentId);
  if (conflict) {
    throw new errors.ValidationError(
      `A tag named "${conflict.name}" already exists in locale "${locale}" (names are compared case-insensitively).`,
    );
  }
};

export const createTagValidationMiddleware = (strapi: Core.Strapi): DocumentMiddleware =>
  onDocumentWrite(TAG_UID, async ({ data, documentId, locale }) => {
    const name = normalizeName(data);
    normalizeSynonyms(data);

    if (name === undefined) {
      return;
    }

    await assertNameUniqueInLocale(
      strapi,
      name,
      await resolveLocale(strapi, locale),
      documentId,
    );
  });
