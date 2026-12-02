/**
 * `service-populate` middleware
 */

const populate = {
  serviceExplanation: true,
  categories: {
    fields: ['name', 'documentId'],
  },
  applicationProcess: {
    populate: {
      steps: true,
    },
  },
  faq: {
    populate: {
      questions: true,
    },
  },
  benefitsSection: {
    populate: {
      items: true,
    },
  },
  whoCanUse: {
    populate: {
      targetAudience: true,
      eligibilityRequirements: true,
    },
  },
  requirements: {
    populate: {
      groups: true,
    },
  },
  roles: {
    fields: ['role'],
  },
  legalBasis: true,
  feedbackSection: true,
  helpdesk: true,
  applyButton: true,
  provider: {
    fields: ['name', 'documentId'],
    populate: {
      logo: {
        fields: ['url', 'alternativeText'],
      },
    },
  },
  icon: {
    fields: ['url', 'alternativeText', 'focalPoint'],
  },
};

export default function servicePopulate() {
  return async (ctx, next) => {
    ctx.query.populate = populate;
    await next();
  };
}
