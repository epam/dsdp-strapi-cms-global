/**
 * Blocks the public /api/news-authors list endpoint.
 *
 * The `find` route must remain registered so Strapi's output sanitizer
 * allows `news_author` to appear in article responses, but direct listing
 * of news-authors is not intended to be public.
 */
export default function newsAuthorBlockList() {
  return async (ctx: any) => {
    ctx.throw(404, 'Not Found');
  };
}
