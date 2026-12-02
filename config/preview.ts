import type { Core, UID } from '@strapi/strapi';

type StrapiEnv = {
  (key: string): string | undefined;
};

type PreviewHandlerInput = {
  documentId?: string;
  locale?: string;
  status?: string;
};

// 7 days in ms — shortest lifespan Strapi supports via the admin panel.
const PREVIEW_TOKEN_LIFESPAN_MS = 7 * 24 * 60 * 60 * 1000;

// Keep recent preview tokens for concurrent editors, but prune stale same-entry
// tokens created more than 8 hours ago.
const PREVIEW_TOKEN_STALE_AFTER_MS = 8 * 60 * 60 * 1000;

const getPreviewPathname = (uid: UID.ContentType, documentId?: string): string | null => {
  switch (uid) {
    case 'api::home.home':
    case 'api::header.header':
    case 'api::sign-in-modal.sign-in-modal':
    case 'api::footer.footer':
    case 'api::global-content-setting.global-content-setting':
      return '/';
    case 'api::service-catalog.service-catalog':
      return '/service-catalog';
    case 'api::my-data.my-data':
      return '/my-data';
    case 'api::terms.terms':
      return '/terms';
    case 'api::contact-page.contact-page':
      return '/contact-us';
    case 'api::about.about': 
      return '/about-us';
    case 'api::article.article':
      return documentId ? `/articles/${documentId}` : '/articles';
    case 'api::guide.guide':
      return documentId ? `/guides/${documentId}` : '/guides';
    case 'api::service.service':
      return documentId ? `/services/${documentId}` : '/service-catalog';
    case 'api::business-event.business-event':
      return documentId ? `/service-catalog/business-event/${documentId}` : '/service-catalog';
    case 'api::category.category':
      return documentId ? `/service-catalog/category/${documentId}` : '/service-catalog';
    case 'api::provider.provider':
      return documentId ? `/service-catalog/provider/${documentId}` : '/service-catalog';
    default:
      return null;
  }
};

export const createPreviewConfig = (env: StrapiEnv) => ({
  enabled: true,
  config: {
    allowedOrigins: env('CLIENT_URL'),
    async handler(uid: UID.ContentType, { documentId, locale, status }: PreviewHandlerInput) {
      const clientUrl = env('CLIENT_URL');

      if (!clientUrl) {
        return null;
      }

      const pathname = getPreviewPathname(uid, documentId);

      if (!pathname) {
        return null;
      }

      const previewUrl = new URL(pathname, clientUrl);
      previewUrl.searchParams.set('preview', 'true');

      if (locale) {
        previewUrl.searchParams.set('locale', locale);
      }

      if (status) {
        previewUrl.searchParams.set('status', status);
      }

      if (status === 'draft') {
        const strapiInstance = (globalThis as unknown as { strapi?: Core.Strapi }).strapi;
        if (!strapiInstance) {
          return null;
        }
        const tokenService = strapiInstance.service('admin::api-token');
        const tokenNamePrefix = `preview-${uid}-${documentId ?? 'root'}-`;

        const existingTokens = await tokenService.list({});
        const now = Date.now();

        await Promise.all(
          existingTokens
            .filter((token: { id: string | number; name: string }) => token.name.startsWith(tokenNamePrefix))
            .map(async (token: { id: string | number; name: string }) => {
              const suffix = token.name.slice(tokenNamePrefix.length);

              if (!/^\d+$/.test(suffix)) {
                return;
              }

              const createdAtMs = Number(suffix);
              if (!Number.isFinite(createdAtMs)) {
                return;
              }

              if (now - createdAtMs > PREVIEW_TOKEN_STALE_AFTER_MS) {
                await tokenService.revoke(token.id);
              }
            }),
        );

        const token = await tokenService.create({
          name: `${tokenNamePrefix}${now}`,
          description: 'Auto-generated short-lived preview token',
          type: 'read-only',
          lifespan: PREVIEW_TOKEN_LIFESPAN_MS,
        });
        previewUrl.searchParams.set('previewToken', token.accessKey);
      }

      return previewUrl.toString();
    },
  },
});