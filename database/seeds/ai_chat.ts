import type { Core } from '@strapi/strapi';
import { seedI18nSingleType } from './_helpers';

const UID = 'api::ai-chat.ai-chat';

const CONTENT = {
  en: {
    title: 'Alt',
    launcherLabel: 'Ask AI',
    guestMessage:
      'Want to see me in action? Complete onboarding and sign in as a registered user, and I will help you '
      + 'with services and applications.',
    emptyTitle: 'How can I help?',
    emptyDescription: 'Ask a question or describe a task, and I will take it from there.',
    placeholder: 'Ask anything...',
    guestPlaceholder: 'Sign in to chat with the assistant',
  },
  fr: {
    title: 'Alt',
    launcherLabel: "Demander à l'IA",
    guestMessage:
      "Envie de me voir à l'œuvre ? Terminez l'inscription et connectez-vous en tant qu'utilisateur enregistré, "
      + 'et je vous aiderai avec les services et les demandes.',
    emptyTitle: 'Comment puis-je vous aider ?',
    emptyDescription: "Posez une question ou décrivez une tâche, et je m'en occupe.",
    placeholder: 'Posez votre question...',
    guestPlaceholder: "Connectez-vous pour discuter avec l'assistant",
  },
};

export default async function seedAiChat(strapi: Core.Strapi): Promise<void> {
  await seedI18nSingleType(strapi, UID, CONTENT, '[seed:ai-chat]');
}
