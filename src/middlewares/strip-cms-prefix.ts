/**
 * Strips the /cms path prefix so Strapi handles requests made directly to
 * :1337/cms/api/... the same way a reverse proxy (Nginx/Kong) would after
 * rewriting /cms → /.
 */
export default () => {
  return async (ctx: any, next: () => Promise<void>) => {
    if (ctx.path.startsWith('/cms')) {
      const stripped = ctx.path.slice(4) || '/';
      ctx.url = ctx.url.replace(ctx.path, stripped);
      ctx.path = stripped;
    }
    await next();
  };
};
