import type { Core } from '@strapi/strapi';
import { seedI18nSingleType } from './_helpers';

const UID = 'api::terms.terms';

const CONTENT = {
  en: {
    title: 'Terms of Service',
    content:
      '## Terms of Service\n\n' +
      'This is placeholder terms-of-service copy for a demo deployment. Replace it with ' +
      'your own legal text before going live.\n\n' +
      '1. **Acceptance of terms** — by using this platform you agree to these terms.\n' +
      '2. **Accounts** — you are responsible for keeping your credentials secure.\n' +
      '3. **Acceptable use** — do not misuse the services offered through this platform.\n' +
      '4. **Changes** — these terms may be updated; continued use means you accept the changes.\n',
  },
  fr: {
    title: "Conditions d'utilisation",
    content:
      "## Conditions d'utilisation\n\n" +
      "Ceci est un texte de démonstration pour les conditions d'utilisation. Remplacez-le par " +
      'votre propre texte juridique avant la mise en production.\n',
  },
};

export default async function seedTerms(strapi: Core.Strapi): Promise<void> {
  await seedI18nSingleType(strapi, UID, CONTENT, '[seed:terms]');
}
