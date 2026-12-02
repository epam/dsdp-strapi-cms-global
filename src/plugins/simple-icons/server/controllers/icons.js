'use strict';

module.exports = ({ strapi }) => ({
  async search(ctx) {
    const { q } = ctx.query;
    const data = await strapi.plugin('simple-icons').service('icons').search(q);

    ctx.body = { data };
  },
});
