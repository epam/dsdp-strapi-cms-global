import type { Core } from '@strapi/strapi';
import { Context } from 'koa';

const DRAFT_ACCESS_MESSAGE =
  'Draft content is temporarily unavailable. Access to draft entries is restricted.';

const isDraftStatusRequested = (status: unknown): boolean => {
  if (typeof status === 'string') {
    return status.toLowerCase() === 'draft';
  }

  if (Array.isArray(status)) {
    return status.some((entry) => typeof entry === 'string' && entry.toLowerCase() === 'draft');
  }

  return false;
};

const extractBearerToken = (authHeader: string | undefined): string | null => {
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
};

const isTokenValid = async (rawToken: string): Promise<boolean> => {
  try {
    const strapiInstance = (global as unknown as { strapi: Core.Strapi }).strapi;
    const tokenService = strapiInstance.service('admin::api-token');
    const hashedToken = tokenService.hash(rawToken);
    const record = await tokenService.getByAccessKey(hashedToken);

    if (!record) {
      return false;
    }

    if (record.expiresAt && new Date(record.expiresAt).getTime() < Date.now()) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

export default () => {
  return async (ctx: Context, next: () => Promise<void>) => {
    if (!ctx.path.startsWith('/api') || !isDraftStatusRequested(ctx.query?.status)) {
      await next();
      return;
    }

    const rawToken = extractBearerToken(ctx.get('Authorization'));

    if (!rawToken || !(await isTokenValid(rawToken))) {
      ctx.status = 403;
      ctx.type = 'application/json';
      ctx.body = {
        data: null,
        error: {
          status: 403,
          name: 'ForbiddenError',
          message: DRAFT_ACCESS_MESSAGE,
        },
      };
      return;
    }

    await next();
  };
};
