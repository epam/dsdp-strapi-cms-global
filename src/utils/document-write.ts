import type { Core } from '@strapi/strapi';

/**
 * Shared plumbing for document-service middlewares that validate a write before
 * it is persisted.
 */

export type DocumentMiddleware = Parameters<Core.Strapi['documents']['use']>[0];

const WRITE_ACTIONS = new Set(['create', 'update']);

export type DocumentWrite<TData> = {
  uid: string;
  action: string;
  data: TData;
  documentId?: string;
  locale?: string;
};

/**
 * Build a document middleware that runs `handler` for create/update writes on
 * `target`, and passes every other operation straight through.
 */
export const onDocumentWrite = <TData = Record<string, unknown>>(
  target: string | Iterable<string>,
  handler: (write: DocumentWrite<TData>) => void | Promise<void>,
): DocumentMiddleware => {
  const uids = typeof target === 'string' ? new Set([target]) : new Set(target);

  return async (context, next) => {
    const uid = context.contentType?.uid;

    if (!uid || !uids.has(uid) || !WRITE_ACTIONS.has(context.action)) {
      return next();
    }

    const params = context.params as Record<string, unknown> | undefined;
    const data = (params && 'data' in params ? params.data : undefined) as TData | undefined;

    if (!data) {
      return next();
    }

    const locale = params?.locale;

    await handler({
      uid,
      action: context.action,
      data,
      documentId:
        context.action === 'update' && typeof params?.documentId === 'string'
          ? params.documentId
          : undefined,
      locale: typeof locale === 'string' && locale.length > 0 ? locale : undefined,
    });

    return next();
  };
};
