/**
 * `home-populate` middleware
 */

import type { Core } from '@strapi/strapi';

const MEDIA_FIELDS = ['url', 'alternativeText'];

const populate = {
  blocks: {
    on: {
      'blocks.hero': {
        populate: {
          backgroundImage: {
            fields: MEDIA_FIELDS,
          },
          cta: true,
        },
      },
      'blocks.demo-steps': {
        populate: {
          header: {
            populate: {
              action: true,
            },
          },
          steps: {
            populate: {
              action: true,
            },
          },
        },
      },
      'blocks.banner': {
        populate: {
          Link: true,
        },
      },
      'blocks.title-and-description': true,
      'blocks.product-illustration': {
        populate: {
          icon: {
            fields: MEDIA_FIELDS,
          },
        },
      },
      'blocks.capabilities': {
        populate: {
          cards: {
            populate: {
              icon: {
                fields: MEDIA_FIELDS,
              },
            },
          },
          cta: true,
        },
      },
      'blocks.use-cases': {
        populate: {
          items: true,
          cta: true,
        },
      },
      'service.faq': {
        populate: {
          questions: true,
        },
      },
      'blocks.tech-stack': {
        populate: {
          categories: {
            populate: {
              items: {
                populate: {
                  logo: {
                    fields: MEDIA_FIELDS,
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

// Optional blocks are dropped when empty so the frontend never renders them.
const isEmptyOptionalBlock = (block: any): boolean => {
  switch (block.__component) {
    case 'blocks.product-illustration':
      return !block.icon;
    case 'service.faq':
      return !block.questions?.length;
    case 'blocks.tech-stack':
      return !block.categories?.some((category: any) => category.items?.length);
    default:
      return false;
  }
};

// Items that name a Simple Icon instead of uploading a logo get the icon inlined as
// an image source, so the frontend renders both kinds the same way.
const resolveSimpleIcons = async (strapi: Core.Strapi, block: any) => {
  const icons = strapi.plugin('simple-icons').service('icons');

  for (const category of block.categories ?? []) {
    for (const item of category.items ?? []) {
      if (item.logo || !item.simpleIcon) continue;

      const icon = await icons.find(item.simpleIcon);
      if (icon) {
        item.logo = { url: icons.toDataUri(icon), alternativeText: icon.title };
      }
    }
  }
};

export default (config, { strapi }: { strapi: Core.Strapi }) => {
  // Add your own logic here.
  return async (ctx, next) => {
    strapi.log.info('In home-populate middleware.');
    ctx.query.populate = populate;

    await next();

    if (ctx.body && ctx.body.data) {
      const { data } = ctx.body;

      if (data.blocks && Array.isArray(data.blocks)) {
        data.blocks = data.blocks.filter((block) => !isEmptyOptionalBlock(block));

        for (const block of data.blocks) {
          if (block.__component === 'blocks.hero' && Array.isArray(block.searchCategories)) {
            block.searchCategories = block.searchCategories.map(cat => cat.value);
          }

          if (block.__component === 'blocks.tech-stack') {
            await resolveSimpleIcons(strapi, block);
          }
        }
      }
    }
  };
};
