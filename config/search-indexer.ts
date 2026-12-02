/**
 * Configuration for the search-indexer middleware.
 *
 * Centralises env access in one place (Strapi's config layer) so runtime code
 * reads settings via `strapi.config.get('search-indexer.…')` instead of touching
 * `process.env` directly. Defaults live here, not scattered across modules.
 */
export default ({ env }) => {
  // env.int() only substitutes `fallback` when the key is entirely unset — an
  // invalid value (e.g. a typo) parses to NaN and is returned as-is, which would
  // make the webhook timeout fire immediately. Guard explicitly.
  const int = (key: string, fallback: number): number => {
    const value = env.int(key, fallback);
    return Number.isNaN(value) ? fallback : value;
  };

  return {
    /** Master switch for the live middleware. */
    enabled: env.bool('SEARCH_INDEX_EVENTS_ENABLED', false),
    webhook: {
      url: env('SEARCH_WEBHOOK_URL'),
      token: env('SEARCH_WEBHOOK_TOKEN'),
      timeoutMs: int('SEARCH_WEBHOOK_TIMEOUT_MS', 5_000),
    },
  };
};
