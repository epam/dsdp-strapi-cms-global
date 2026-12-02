'use strict';

module.exports = {
  register({ strapi }) {
    // Stored as a plain string (the icon slug); the admin input adds search and preview.
    strapi.customFields.register({ name: 'icon', plugin: 'simple-icons', type: 'string' });
  },
  services: { icons: require('./services/icons') },
  controllers: { icons: require('./controllers/icons') },
  routes: {
    admin: {
      type: 'admin',
      routes: [
        {
          method: 'GET',
          path: '/search',
          handler: 'icons.search',
          config: { policies: [] },
        },
      ],
    },
  },
};
