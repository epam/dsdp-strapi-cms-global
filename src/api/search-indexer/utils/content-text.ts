/**
 * Pure helpers that project a Strapi document into the flat
 * { summary, content } shape consumed by Elasticsearch.
 *
 * Both fields are read from explicitly declared paths — `description` for every
 * type, and the type's own {@link INDEXED_TYPES} `contentPath` for `content`.
 * The previous version discovered content by walking the whole document and
 * excluding known-noisy keys; that denylist could only ever be complete for the
 * fields that existed when it was written, and it leaked tag names and synonyms
 * into `content`, which made tags searchable as body text. Search relevance is
 * an editorial decision, so the fields that feed it are declared, not inferred.
 */
import { convert } from 'html-to-text';
import MarkdownIt from 'markdown-it';

const markdown = new MarkdownIt({ html: true });

/**
 * Headings are uppercased by default, which matters for Azerbaijani: "ödənişi"
 * would become "ÖDƏNIŞI", and that does not round-trip under a Turkish or
 * Azerbaijani lowercase filter (I lowercases to ı, not i).
 */
const HEADING_SELECTORS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((selector) => ({
  selector,
  options: { uppercase: false },
}));

const collapseWhitespace = (input: string): string => input.replace(/\s+/g, ' ').trim();

/** Renders a rich-text/markdown field down to the plain prose Elasticsearch indexes. */
const toPlainText = (input: string): string =>
  collapseWhitespace(
    convert(markdown.render(input), {
      wordwrap: false,
      selectors: [
        ...HEADING_SELECTORS,
        { selector: 'a', options: { ignoreHref: true } },
        { selector: 'img', format: 'skip' },
      ],
    }),
  );

/**
 * Follows `path` through the document and returns the string it lands on.
 * A missing segment, an unpopulated component, or a non-string leaf all yield
 * `''` — an absent optional field is normal, not an error.
 */
const readTextAt = (doc: unknown, path: readonly string[]): string => {
  let node = doc;
  for (const key of path) {
    if (node == null || typeof node !== 'object') {
      return '';
    }
    node = (node as Record<string, unknown>)[key];
  }
  return typeof node === 'string' ? node : '';
};

export type FlatProjection = {
  summary: string;
  content: string;
};

/** Field every indexed type maps to the Elasticsearch `summary` field. */
export const SUMMARY_PATH = ['description'] as const;

export const extractSearchText = (
  doc: Record<string, unknown> | null | undefined,
  contentPath: readonly string[],
): FlatProjection => ({
  summary: toPlainText(readTextAt(doc, SUMMARY_PATH)),
  content: toPlainText(readTextAt(doc, contentPath)),
});
