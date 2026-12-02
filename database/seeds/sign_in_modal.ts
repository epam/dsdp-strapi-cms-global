import type { Core } from '@strapi/strapi';
import { seedI18nSingleType } from './_helpers';

const UID = 'api::sign-in-modal.sign-in-modal';

const CONTENT = {
  en: {
    title: 'Sign in to DRDP',
    intro:
      'DRDP is a live demo platform where you can experience how digital registries, permits, and '
      + 'citizen–officer services actually work — not just read about them.',
    newUserHeading: 'New here?',
    newUserDescription: 'Request access to explore the platform.',
    // TODO: point to the "Onboarding to DRDP demo portal" wizard once that page exists
    newUserCta: { label: 'SEND REQUEST', url: '/service-catalog' },
    existingUserHeading: 'Already have an account?',
    existingUserDescription: 'Sign in below.',
    existingUserButtonLabel: 'SIGN IN',
  },
  fr: {
    title: 'Se connecter à DRDP',
    intro:
      'DRDP est une plateforme de démonstration en direct où vous pouvez découvrir comment fonctionnent '
      + 'réellement les registres numériques, les permis et les services citoyens–agents — sans vous '
      + 'contenter de lire à leur sujet.',
    newUserHeading: 'Nouveau ici ?',
    newUserDescription: "Demandez l'accès pour explorer la plateforme.",
    newUserCta: { label: 'ENVOYER LA DEMANDE', url: '/service-catalog' },
    existingUserHeading: 'Vous avez déjà un compte ?',
    existingUserDescription: 'Connectez-vous ci-dessous.',
    existingUserButtonLabel: 'SE CONNECTER',
  },
};

export default async function seedSignInModal(strapi: Core.Strapi): Promise<void> {
  await seedI18nSingleType(strapi, UID, CONTENT, '[seed:sign-in-modal]');
}
