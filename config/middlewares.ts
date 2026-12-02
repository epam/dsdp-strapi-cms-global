function mediaOriginFromEnv(raw: string | undefined): string | undefined {
  const s = raw?.trim();
  if (!s) return undefined;
  const href = /^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`;
  const match = href.match(/^([a-z][a-z0-9+.-]*:\/\/[^/?#]+)/i);
  return match ? match[1] : undefined;
}

const s3MediaOrigin = mediaOriginFromEnv(process.env.S3_PUBLIC_BASE_URL);

export default [
  'global::block-unauthorized-draft',
  'global::strip-cms-prefix',
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:', s3MediaOrigin].filter(Boolean),
          'img-src': [
            "'self'",
            'data:',
            'blob:',
            'market-assets.strapi.io',
            s3MediaOrigin,
          ].filter(Boolean),
          'media-src': [
            "'self'",
            'data:',
            'blob:',
            'market-assets.strapi.io',
            s3MediaOrigin,
          ].filter(Boolean),
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
