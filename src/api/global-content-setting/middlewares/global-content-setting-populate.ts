import type { Core } from '@strapi/strapi';

export default function globalContentSettingPopulate(config, { strapi }: { strapi: Core.Strapi }) {
  return async function middleware(ctx, next) {
    strapi.log.info('In global-content-setting-populate middleware.');
    ctx.query.populate = {
      featuredArticle: { fields: ['documentId'] },
      featuredGuide: { fields: ['documentId'] },
      defaultCategoryImage: { fields: ['url', 'alternativeText', 'focalPoint'] },
      defaultServiceImage: { fields: ['url', 'alternativeText', 'focalPoint'] },
      defaultProviderImage: { fields: ['url', 'alternativeText', 'focalPoint'] },
    };
    await next();

    const locale = (ctx.query.locale as string) || 'en';
    const data = ctx.body?.data;

    if (data?.featuredArticle?.documentId) {
      const localizedArticle = await strapi.documents('api::article.article').findOne({
        documentId: data.featuredArticle.documentId,
        status: 'published',
        locale,
        populate: {
          poster: { fields: ['url', 'alternativeText', 'formats', 'focalPoint'] },
          categories: { fields: ['name'] },
        },
      } as any);
      ctx.body.data.featuredArticle = localizedArticle ?? null;
    }

    if (data?.featuredGuide?.documentId) {
      const localizedGuide = await strapi.documents('api::guide.guide').findOne({
        documentId: data.featuredGuide.documentId,
        status: 'published',
        locale,
        populate: {
          picture: { fields: ['url', 'alternativeText', 'formats', 'focalPoint'] },
          categories: { fields: ['name'] },
        },
        fields: ['title', 'description', 'aboutContent', 'videoUrl', 'duration'],
      } as any);

      if (localizedGuide) {
        const words = (localizedGuide as any).aboutContent?.trim().split(/\s+/).filter(Boolean).length ?? 0;
        (localizedGuide as any).timeToRead = Math.ceil(words / 130);
        delete (localizedGuide as any).aboutContent;
      }

      ctx.body.data.featuredGuide = localizedGuide ?? null;
    }
  };
}
