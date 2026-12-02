/**
 * Search projection of the public list routes, requested by search-service's
 * reindex with `?searchProjection=true`.
 *
 * The frontend list middlewares (`guides-populate`, `services-populate`,
 * `articles-populate`) otherwise force their own populate and strip the content
 * sources, so the reindex would index empty `content`. Every field here is
 * already public (detail routes, `/api/tags`): the flag changes the response
 * shape, not access. Frontend requests never send it.
 */

type ContentSource = {
  fields?: string[];
  populate?: Record<string, unknown>;
};

const FIELDS = ['title', 'description', 'locale', 'createdAt', 'updatedAt', 'publishedAt'];

const POPULATE = {
  categories: {
    fields: ['name'],
  },
  tags: {
    fields: ['documentId'],
    populate: { synonyms: true },
  },
};

/**
 * Consumes the `searchProjection` flag. When it is set, narrows the query to the
 * indexed fields plus the type's content source and returns true; otherwise
 * leaves the query to the caller's frontend populate and returns false.
 */
export const applySearchProjection = (ctx, content: ContentSource): boolean => {
  const requested = ctx.query.searchProjection === 'true';
  delete ctx.query.searchProjection;

  if (requested) {
    ctx.query.fields = [...FIELDS, ...(content.fields ?? [])];
    ctx.query.populate = { ...POPULATE, ...content.populate };
  }
  return requested;
};
