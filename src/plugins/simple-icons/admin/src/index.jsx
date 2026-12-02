import { PuzzlePiece } from '@strapi/icons';

export default {
  register(app) {
    app.customFields.register({
      name: 'icon',
      pluginId: 'simple-icons',
      type: 'string',
      icon: PuzzlePiece,
      intlLabel: { id: 'simple-icons.label', defaultMessage: 'Simple Icon' },
      intlDescription: {
        id: 'simple-icons.description',
        defaultMessage: 'Brand icon chosen from the Simple Icons set by its slug',
      },
      components: {
        Input: async () => import('./components/SimpleIconInput.jsx'),
      },
    });
  },
};
