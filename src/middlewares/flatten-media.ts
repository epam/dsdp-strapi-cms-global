/**
 * `flatten-media` middleware
 *
 * Opt-in per route. Transforms Strapi media objects in the response
 * into a flat shape:
 *
 *   { url, alt, formats?: { thumbnail: "url", small: "url", … } }
 *
 * Detection heuristic: any object with a string `url` AND an
 * `alternativeText` key is treated as a media object.
 */

const isMediaObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Record<string, unknown>).url === 'string' &&
  'alternativeText' in value;

const flattenFormats = (
  formats: Record<string, unknown>,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(formats)
      .filter(([, variant]) => typeof variant === 'object' && variant !== null && 'url' in variant)
      .map(([key, variant]) => [key, (variant as Record<string, unknown>).url as string]),
  );

const transformMedia = (
  obj: Record<string, unknown>,
): Record<string, unknown> => {
  const result: Record<string, unknown> = {
    url: obj.url,
    alt: obj.alternativeText ?? null,
  };

  if (obj.formats && typeof obj.formats === 'object') {
    result.formats = flattenFormats(
      obj.formats as Record<string, unknown>,
    );
  }

  if ('focalPoint' in obj) {
    result.focalPoint = obj.focalPoint ?? null;
  }

  return result;
};

const transformValue = (value: unknown): unknown => {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(transformValue);
  if (typeof value !== 'object') return value;

  const obj = value as Record<string, unknown>;

  if (isMediaObject(obj)) return transformMedia(obj);

  // Recurse into regular objects
  return Object.fromEntries(
    Object.entries(obj).map(([key, val]) => [key, transformValue(val)]),
  );
};

export default function flattenMedia() {
  return async (ctx, next) => {
    await next();

    if (ctx.body?.data) {
      ctx.body.data = transformValue(ctx.body.data);
    }
  };
}
