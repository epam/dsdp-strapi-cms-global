/**
 * Locales the deployment is configured to serve. Read from the environment
 * — `SUPPORTED_LOCALES` (comma-separated) and `DEFAULT_LOCALE` — rather than
 * hardcoded, so changing the locale set is an ops change (a ConfigMap edit +
 * rollout) rather than a code change. See `deploy-templates/templates/configmap-locales.yaml`
 * and `.env.example` for how these are set.
 *
 * The seed system only ever iterates `LOCALE_CODES`, so adding/removing a
 * locale here is the only edit needed on the code side; translated demo
 * content for a given locale still has to be supplied in each seed file
 * (see `database/seeds/header.ts` for the pattern) — a ConfigMap can
 * configure *which* locales exist, not what their copy says.
 */

const FALLBACK_LOCALE_CODES = ['en', 'fr'] as const;
const FALLBACK_DEFAULT_LOCALE = 'en';

const parseSupportedLocales = (raw: string | undefined): string[] => {
  const codes = (raw ?? '')
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean);

  return codes.length > 0 ? codes : [...FALLBACK_LOCALE_CODES];
};

export const LOCALE_CODES: readonly string[] = parseSupportedLocales(process.env.SUPPORTED_LOCALES);

export const DEFAULT_LOCALE: string = LOCALE_CODES.includes(process.env.DEFAULT_LOCALE ?? '')
  ? (process.env.DEFAULT_LOCALE as string)
  : (LOCALE_CODES[0] ?? FALLBACK_DEFAULT_LOCALE);

export type LocaleCode = string;
export type LocalizedContent<T> = Record<string, T>;
