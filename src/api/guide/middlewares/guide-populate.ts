/**
 * `guide-populate` middleware
 */

const populate = {
  picture: {
    fields: ['url', 'alternativeText', 'formats', 'focalPoint'],
  },
  videoTranscript: true,
  accordionItems: true,
  recommendations: {
    populate: {
      image: { fields: ['url', 'alternativeText', 'formats', 'focalPoint'] },
    },
  },
  howToChoose: true,
  filingObligations: true,
  feedback: true,
  cta: {
    populate: {
      service: { fields: ['documentId', 'title'] },
    },
  },
  categories: {
    fields: ['name', 'documentId'],
  },
};

export default function guidePopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();

    const guide = ctx.body?.data;
    if (guide) {
      const words = guide.aboutContent?.trim().split(/\s+/).filter(Boolean).length ?? 0;
      guide.timeToRead = Math.ceil(words / 130);
    }
  };
}
