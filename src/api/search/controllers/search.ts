
/**
 * A set of functions called "actions" for `search`
 */
export default {
  // exampleAction: async (ctx, next) => {
  //   try {
  //     ctx.body = 'ok';
  //   } catch (err) {
  //     ctx.body = err;
  //   }
  // }
  async search(ctx) {
    const { query, locale } = ctx.request.query;
    const resultObj = {
      result: { services: [], guides: [], news: [] }
    };
    if (!query) {
      return resultObj;
    }
    // Use provided locale or default to 'en'
    const searchLocale = locale || 'en';
    const services = await strapi.documents("api::service.service").findMany({
      filters: {
        title: {
          $containsi: query,
        }
      },
      status: 'published',
      locale: searchLocale,
      fields: ['title'],
    });
    const news = await strapi.documents("api::article.article").findMany({
      filters: {
        title: {
          $containsi: query,
        }
      },
      status: 'published',
      locale: searchLocale,
      fields: ['title'],
    });
    const guides = await strapi.documents("api::guide.guide").findMany({
      filters: {
        title: {
          $containsi: query,
        }
      },
      status: 'published',
      locale: searchLocale,
      fields: ['title'],
    });
    
    resultObj.result = { services, news, guides };
    return resultObj;
  },
};