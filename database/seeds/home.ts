import fs from 'node:fs';
import path from 'node:path';
import type { Core } from '@strapi/strapi';
import { ensureAsset, seedI18nSingleType } from './_helpers';

const UID = 'api::home.home';

// Order matters: it is the order of the cards on the home page.
export const DEMO_STEPS = [
  {
    en: {
      title: 'Get Access',
      subtitle: 'Set up your demo account 100% free',
      description:
        'Register with your email and get immediate access to both the citizen and officer portals — '
        + 'no approval, no waiting. Your personal demo environment is ready right away.',
    },
    fr: {
      title: "Obtenir l'accès",
      subtitle: 'Créez votre compte de démonstration, 100 % gratuit',
      description:
        "Inscrivez-vous avec votre e-mail et accédez immédiatement aux portails citoyen et agent — "
        + 'sans validation, sans attente. Votre environnement de démonstration personnel est prêt tout de suite.',
    },
  },
  {
    en: {
      title: 'See It Live',
      subtitle: 'Run a real government service end-to-end',
      description:
        'Submit an application as a citizen, watch it move through an automated process, and receive a '
        + 'legally-signed document. No simulation — this runs on a live DRDP instance.',
    },
    fr: {
      title: 'Le voir en direct',
      subtitle: 'Exécutez un vrai service public de bout en bout',
      description:
        'Déposez une demande en tant que citoyen, regardez-la traverser un processus automatisé et recevez un '
        + 'document juridiquement signé. Aucune simulation — tout fonctionne sur une instance DRDP réelle.',
    },
  },
  {
    en: {
      title: 'Go Deeper',
      subtitle: "Step into the officer's seat",
      description:
        'Switch to the officer portal and process the application you just submitted. Review, verify, '
        + 'approve, sign. See the full citizen-to-officer workflow from both sides.',
    },
    fr: {
      title: 'Aller plus loin',
      subtitle: "Mettez-vous à la place de l'agent",
      description:
        "Passez au portail agent et traitez la demande que vous venez de déposer. Examinez, vérifiez, "
        + 'approuvez, signez. Découvrez le parcours complet, du citoyen à l’agent, des deux côtés.',
    },
  },
  {
    en: {
      title: 'Make It Yours',
      subtitle: 'Ready to build your own digital system?',
      description:
        'You have seen what DRDP can do. Tell us about your use case and we will scope your first service together.',
    },
    fr: {
      title: 'Le faire vôtre',
      subtitle: 'Prêt à construire votre propre système numérique ?',
      description:
        'Vous avez vu ce que DRDP peut faire. Parlez-nous de votre cas d’usage et nous définirons ensemble votre premier service.',
    },
  },
];

// Copy from the DRDP demo portal home page design. `blocks.demo-steps`,
// `blocks.capabilities` and `blocks.use-cases` are required by
// `home-blocks-validation`; demo steps are filled from DEMO_STEPS.
const CONTENT = {
  en: {
    blocks: [
      {
        __component: 'blocks.title-and-description',
        title: 'One Platform. Zero licenses. No vendor lock-in.',
        description:
          'Speed up your government digital transformation with the DRDP — your unified, agile, '
          + 'and state-proven agentic systems solution.',
      },
      {
        __component: 'blocks.hero',
        title:
          'AI-enabled Low-Code Platform for Information Systems, Digital Government Services '
          + 'development and administrative procedures automation',
        description:
          'Designed to accelerate digital transformation, streamline automation of administrative '
          + 'procedures, simplify the software development lifecycle (SDLC), and deliver measurable '
          + 'impact, the DRDP platform empowers you to build, orchestrate, and govern advanced '
          + 'AI-driven agentic systems and digital services seamlessly—while effectively reducing '
          + 'costs and time-to-market.',
        cta: { label: 'Explore documentation', link: '/guides', isExternal: false },
      },
      {
        __component: 'blocks.banner',
        title: 'This Portal, all the cases and back-end system are built 100% utilizing DRDP capabilities.',
        subtitle: 'Ready to see firsthand how it works?',
        Link: [{ label: "Start your Journey here", link: '/service-catalog', isExternal: false }],
      },
      {
        __component: 'blocks.demo-steps',
        header: {
          title: 'Try DRDP in Action — Completely Free',
          description:
            'Explore the full power of our platform with an interactive demo. No credit card '
            + 'required, no hidden subscriptions, and zero spam in your inbox.',
          action: { label: "View all services", action: '/service-catalog' },
        },
        steps: [],
      },
      {
        __component: 'blocks.capabilities',
        title: 'What Can You Build on DRDP?',
        subtitle:
          'A configurable environment for digital services of any complexity — from a single '
          + 'submission form to a full registry with automated processing, analytics, and digital documents.',
        cards: [
          {
            title: 'Digital Services & Process Automation',
            description:
              'End-to-end digital services out of the box: citizen and officer portals ready from '
              + 'day one, with multi-step workflows, role-based routing, and business rules built in. '
              + 'Automatic transitions, notifications, and escalations — no manual administration, '
              + 'no custom backend code.',
          },
          {
            title: 'Registries & Databases',
            description:
              'Structured management of any data — objects, persons, licenses, assets — with search, '
              + 'filtering, versioning, and role-based access control. No Excel files, no paper archives.',
          },
          {
            title: 'Analytics & Digital Documents',
            description:
              'Real-time dashboards for managers and operators. Branded digital extracts and '
              + 'certificates generated automatically as a process outcome — legally valid, no manual issuance.',
          },
          {
            title: 'AI Capabilities',
            description:
              'Conversational AI lets citizens complete services in chat and get official documents '
              + 'without filling forms. Officers use an AI co-pilot to summarize cases and suggest '
              + 'compliant decisions. Dev teams build faster at every SDLC stage.',
          },
        ],
        closingStatement:
          'The platform adapts to your service — not the other way around. A property registry, a '
          + 'permit system, corporate onboarding, compliance management — all built on the same '
          + 'platform using the same approach. Your service, your rules, your data — one platform.',
        cta: { label: "Explore all capabilities", link: '/guides', isExternal: false },
      },
      {
        __component: 'blocks.use-cases',
        title: 'What cases can be covered?',
        items: [
          {
            title: 'Driving Transformation at Scale:',
            description: 'Governments, NGOs, and the Private Sector',
          },
          {
            title: 'Elevating the User Experience:',
            description:
              'Launch intuitive service portals that make interacting with government agencies, '
              + 'international organizations (like the UN or Red Cross), and corporate enterprises '
              + 'fast, transparent, and accessible.',
          },
          {
            title: 'Automating End-to-End Operations & Administrative Procedures:',
            description:
              'Build robust digital registries and information systems for licensing, grant '
              + 'management, and workflows requiring strict, deterministic compliance. We connect '
              + 'user-friendly public interfaces with powerful back-office tools, ensuring rapid, '
              + "legally sound decision-making—whether it's issuing a business permit, approving "
              + 'humanitarian aid, or processing corporate certifications.',
          },
        ],
        cta: { label: "Explore cases", link: '/contact-us', isExternal: false },
      },
      {
        __component: 'service.faq',
        title: 'Q&A section',
        questions: [
          { title: 'What is DRDP?' },
          { title: 'What DRDP used for?' },
          { title: 'Is it really free? Are there any hidden fees or automatic renewals?' },
          { title: 'Is DRDP low-code platform?' },
          { title: 'Is DRDP app generator platfrom?' },
          { title: 'Is DRDP really usefull in the era of AI?' },
          { title: 'How does DRDPs combine AI development with low-code?' },
          { title: 'What are the benefits of using DRDP AI development?' },
          { title: 'What is digital service?' },
          { title: 'Can DRDP implementation help to improve counties EGDI index?' },
          { title: 'Can citizens and officers use the portals on mobile devices?' },
        ],
      },
      {
        __component: 'blocks.tech-stack',
        title: 'Technology Stack',
        categories: [
          { name: 'UI Portal', items: [{ name: 'React', simpleIcon: 'react' }, { name: 'Redux', simpleIcon: 'redux' }, { name: 'MUI', simpleIcon: 'mui' }, { name: 'TypeScript', simpleIcon: 'typescript' }, { name: 'JavaScript', simpleIcon: 'javascript' }] },
          {
            name: 'AI capability',
            items: [
              { name: 'Codemie', logoAsset: 'tech-codemie' },
              { name: 'Elitea', logoAsset: 'tech-elitea' },
              { name: 'DIAL', logoAsset: 'tech-dial' },
            ],
          },
          { name: 'User & Secret Mgmt', items: [{ name: 'Keycloak', simpleIcon: 'keycloak' }, { name: 'Vault', simpleIcon: 'vault' }] },
          { name: 'Log Mgmt & APM', items: [{ name: 'Fluentd', simpleIcon: 'fluentd' }, { name: 'Kibana', simpleIcon: 'kibana' }, { name: 'Elasticsearch', simpleIcon: 'elasticsearch' }] },
          { name: 'Backup & Storage', items: [{ name: 'Veeam', simpleIcon: 'veeam' }, { name: 'PostgreSQL', simpleIcon: 'postgresql' }, { name: 'MinIO', simpleIcon: 'minio' }] },
          { name: 'Service Mesh & Delivery', items: [{ name: 'Istio', simpleIcon: 'istio' }, { name: 'Git', simpleIcon: 'git' }, { name: 'Sonatype', simpleIcon: 'sonatype' }] },
          { name: 'Backend Runtime', items: [{ name: 'Java', simpleIcon: 'openjdk' }, { name: 'Groovy', simpleIcon: 'apachegroovy' }, { name: 'Spring', simpleIcon: 'spring' }, { name: 'Node.js', simpleIcon: 'nodedotjs' }] },
          { name: 'Persistence & Cache', items: [{ name: 'PostgreSQL', simpleIcon: 'postgresql' }, { name: 'Redis', simpleIcon: 'redis' }, { name: 'MongoDB', simpleIcon: 'mongodb' }] },
          { name: 'Logic & Workflow', items: [{ name: 'Camunda', simpleIcon: 'camunda' }] },
          { name: 'Reporting', items: [{ name: 'Redash', simpleIcon: 'redash' }] },
          { name: 'Delivery & Messaging', items: [{ name: 'Kong', simpleIcon: 'kong' }, { name: 'NGINX', simpleIcon: 'nginx' }, { name: 'Kafka', simpleIcon: 'apachekafka' }] },
          { name: 'Infrastructure Management', items: [{ name: 'Kubernetes', simpleIcon: 'kubernetes' }, { name: 'OpenShift', simpleIcon: 'redhatopenshift' }, { name: 'Helm', simpleIcon: 'helm' }, { name: 'Terraform', simpleIcon: 'terraform' }, { name: 'Bash', simpleIcon: 'gnubash' }] },
        ],
      },
    ],
  },
  fr: {
    blocks: [
      {
        __component: 'blocks.title-and-description',
        title: 'Une seule plateforme. Zéro licence. Aucune dépendance fournisseur.',
        description:
          "Accélérez la transformation numérique de votre administration avec DRDP — votre solution "
          + "de systèmes agentiques unifiée, agile et éprouvée par l'État.",
      },
      {
        __component: 'blocks.hero',
        title:
          "Plateforme low-code dotée d'IA pour les systèmes d'information, le développement de "
          + 'services publics numériques et l’automatisation des procédures administratives',
        description:
          'Conçue pour accélérer la transformation numérique, rationaliser l’automatisation des '
          + 'procédures administratives, simplifier le cycle de vie du développement logiciel (SDLC) '
          + 'et produire un impact mesurable, la plateforme DRDP vous permet de concevoir, '
          + "d'orchestrer et de gouverner sans effort des systèmes agentiques avancés pilotés par "
          + "l'IA et des services numériques, tout en réduisant efficacement les coûts et les délais "
          + 'de mise sur le marché.',
        cta: { label: 'Explorer la documentation', link: '/guides', isExternal: false },
      },
      {
        __component: 'blocks.banner',
        title:
          "Ce portail, tous les cas d'usage et le système back-end sont construits à 100 % avec "
          + 'les capacités de DRDP.',
        subtitle: 'Prêt à voir par vous-même comment cela fonctionne ?',
        Link: [{ label: "Commencez votre parcours ici", link: '/service-catalog', isExternal: false }],
      },
      {
        __component: 'blocks.demo-steps',
        header: {
          title: 'Essayez DRDP en action — entièrement gratuit',
          description:
            'Découvrez toute la puissance de notre plateforme grâce à une démo interactive. Aucune '
            + 'carte bancaire requise, aucun abonnement caché et zéro spam dans votre boîte de réception.',
          action: { label: "Voir tous les services", action: '/service-catalog' },
        },
        steps: [],
      },
      {
        __component: 'blocks.capabilities',
        title: 'Que pouvez-vous construire avec DRDP ?',
        subtitle:
          "Un environnement configurable pour des services numériques de toute complexité — d'un "
          + 'simple formulaire de soumission à un registre complet avec traitement automatisé, '
          + 'analyses et documents numériques.',
        cards: [
          {
            title: 'Services numériques et automatisation des processus',
            description:
              "Des services numériques de bout en bout prêts à l'emploi : portails citoyen et agent "
              + 'opérationnels dès le premier jour, avec des workflows en plusieurs étapes, un routage '
              + 'basé sur les rôles et des règles métier intégrées. Transitions, notifications et '
              + 'escalades automatiques — sans administration manuelle, sans code backend personnalisé.',
          },
          {
            title: 'Registres et bases de données',
            description:
              'Gestion structurée de tout type de données — objets, personnes, licences, actifs — avec '
              + "recherche, filtrage, gestion des versions et contrôle d'accès basé sur les rôles. "
              + "Plus de fichiers Excel, plus d'archives papier.",
          },
          {
            title: 'Analytique et documents numériques',
            description:
              'Tableaux de bord en temps réel pour les responsables et les opérateurs. Extraits et '
              + "certificats numériques à votre image, générés automatiquement à l'issue d'un "
              + 'processus — juridiquement valables, sans émission manuelle.',
          },
          {
            title: "Capacités d'IA",
            description:
              "L'IA conversationnelle permet aux citoyens d'effectuer leurs démarches par chat et "
              + "d'obtenir des documents officiels sans remplir de formulaires. Les agents utilisent "
              + 'un copilote IA pour résumer les dossiers et proposer des décisions conformes. Les '
              + 'équipes de développement avancent plus vite à chaque étape du SDLC.',
          },
        ],
        closingStatement:
          "La plateforme s'adapte à votre service — et non l'inverse. Un registre foncier, un "
          + "système de permis, l'intégration d'entreprises, la gestion de la conformité — tout est "
          + 'construit sur la même plateforme avec la même approche. Votre service, vos règles, vos '
          + 'données — une seule plateforme.',
        cta: { label: "Explorer toutes les capacités", link: '/guides', isExternal: false },
      },
      {
        __component: 'blocks.use-cases',
        title: 'Quels cas peuvent être couverts ?',
        items: [
          {
            title: 'Conduire la transformation à grande échelle :',
            description: 'Gouvernements, ONG et secteur privé',
          },
          {
            title: "Améliorer l'expérience utilisateur :",
            description:
              'Lancez des portails de services intuitifs qui rendent les échanges avec les '
              + 'administrations, les organisations internationales (comme l’ONU ou la Croix-Rouge) '
              + 'et les entreprises rapides, transparents et accessibles.',
          },
          {
            title: 'Automatiser les opérations et les procédures administratives de bout en bout :',
            description:
              "Créez des registres numériques et des systèmes d'information robustes pour les "
              + 'licences, la gestion des subventions et les workflows exigeant une conformité '
              + 'stricte et déterministe. Nous relions des interfaces publiques conviviales à de '
              + 'puissants outils de back-office, pour des décisions rapides et juridiquement '
              + "solides — qu'il s'agisse de délivrer un permis d'exploitation, d'approuver une aide "
              + "humanitaire ou de traiter des certifications d'entreprise.",
          },
        ],
        cta: { label: "Explorer les cas d’usage", link: '/contact-us', isExternal: false },
      },
      {
        __component: 'service.faq',
        title: 'Questions-réponses',
        questions: [
          { title: "Qu'est-ce que DRDP ?" },
          { title: 'À quoi sert DRDP ?' },
          { title: 'Est-ce vraiment gratuit ? Y a-t-il des frais cachés ou des renouvellements automatiques ?' },
          { title: 'DRDP est-elle une plateforme low-code ?' },
          { title: "DRDP est-elle une plateforme de génération d'applications ?" },
          { title: "DRDP est-elle vraiment utile à l'ère de l'IA ?" },
          { title: "Comment DRDP combine-t-elle le développement assisté par l'IA et le low-code ?" },
          { title: "Quels sont les avantages du développement avec l'IA de DRDP ?" },
          { title: "Qu'est-ce qu'un service numérique ?" },
          { title: "La mise en œuvre de DRDP peut-elle aider à améliorer l'indice EGDI des pays ?" },
          { title: 'Les citoyens et les agents peuvent-ils utiliser les portails sur des appareils mobiles ?' },
        ],
      },
      {
        __component: 'blocks.tech-stack',
        title: 'Pile technologique',
        categories: [
          { name: 'Portail UI', items: [{ name: 'React', simpleIcon: 'react' }, { name: 'Redux', simpleIcon: 'redux' }, { name: 'MUI', simpleIcon: 'mui' }, { name: 'TypeScript', simpleIcon: 'typescript' }, { name: 'JavaScript', simpleIcon: 'javascript' }] },
          {
            name: 'Capacités IA',
            items: [
              { name: 'Codemie', logoAsset: 'tech-codemie' },
              { name: 'Elitea', logoAsset: 'tech-elitea' },
              { name: 'DIAL', logoAsset: 'tech-dial' },
            ],
          },
          { name: 'Utilisateurs et secrets', items: [{ name: 'Keycloak', simpleIcon: 'keycloak' }, { name: 'Vault', simpleIcon: 'vault' }] },
          { name: 'Journaux et APM', items: [{ name: 'Fluentd', simpleIcon: 'fluentd' }, { name: 'Kibana', simpleIcon: 'kibana' }, { name: 'Elasticsearch', simpleIcon: 'elasticsearch' }] },
          { name: 'Sauvegarde et stockage', items: [{ name: 'Veeam', simpleIcon: 'veeam' }, { name: 'PostgreSQL', simpleIcon: 'postgresql' }, { name: 'MinIO', simpleIcon: 'minio' }] },
          { name: 'Maillage de services et livraison', items: [{ name: 'Istio', simpleIcon: 'istio' }, { name: 'Git', simpleIcon: 'git' }, { name: 'Sonatype', simpleIcon: 'sonatype' }] },
          { name: "Environnement d'exécution backend", items: [{ name: 'Java', simpleIcon: 'openjdk' }, { name: 'Groovy', simpleIcon: 'apachegroovy' }, { name: 'Spring', simpleIcon: 'spring' }, { name: 'Node.js', simpleIcon: 'nodedotjs' }] },
          { name: 'Persistance et cache', items: [{ name: 'PostgreSQL', simpleIcon: 'postgresql' }, { name: 'Redis', simpleIcon: 'redis' }, { name: 'MongoDB', simpleIcon: 'mongodb' }] },
          { name: 'Logique et workflows', items: [{ name: 'Camunda', simpleIcon: 'camunda' }] },
          { name: 'Rapports', items: [{ name: 'Redash', simpleIcon: 'redash' }] },
          { name: 'Livraison et messagerie', items: [{ name: 'Kong', simpleIcon: 'kong' }, { name: 'NGINX', simpleIcon: 'nginx' }, { name: 'Kafka', simpleIcon: 'apachekafka' }] },
          { name: "Gestion de l'infrastructure", items: [{ name: 'Kubernetes', simpleIcon: 'kubernetes' }, { name: 'OpenShift', simpleIcon: 'redhatopenshift' }, { name: 'Helm', simpleIcon: 'helm' }, { name: 'Terraform', simpleIcon: 'terraform' }, { name: 'Bash', simpleIcon: 'gnubash' }] },
        ],
      },
    ],
  },
};

// Files in `database/seeds/assets/`, uploaded once and reused by name.
const HERO_VIDEO = 'hero.mp4';
const ILLUSTRATION = 'home-illustration.png';
const CAPABILITY_ICONS = [
  'capability-digital-services.png',
  'capability-registries.png',
  'capability-analytics.png',
  'capability-ai.png',
];
type Block = Record<string, any>;

const ASSETS_DIR = path.join(process.cwd(), 'database/seeds/assets');
const LOGO_EXTENSIONS = ['.svg', '.png'];

// Custom (non Simple Icons) tech logos, e.g. EPAM products, are dropped into the
// assets folder as `<logoAsset>.svg|png`. An item whose file is absent is skipped
// so the portal never gets an empty entry; content managers can add it in the admin.
const findLogoAssetFile = (logoAsset: string): string | undefined => (
  LOGO_EXTENSIONS.map((extension) => `${logoAsset}${extension}`)
    .find((filename) => fs.existsSync(path.join(ASSETS_DIR, filename)))
);

async function resolveTechStackBlock(strapi: Core.Strapi, block: Block): Promise<Block> {
  const categories = await Promise.all(block.categories.map(async (category: Block) => {
    const items = (await Promise.all(category.items.map(async ({ logoAsset, ...item }: Block) => {
      if (!logoAsset) return item;

      const filename = findLogoAssetFile(logoAsset);
      const logo = filename ? await ensureAsset(strapi, filename) : null;
      return logo ? { ...item, logo } : null;
    }))).filter(Boolean);

    return { ...category, items };
  }));

  return { ...block, categories: categories.filter((category) => category.items.length > 0) };
}

const buildDemoSteps = (locale: string): Block[] => (
  DEMO_STEPS.map((step) => step[locale as keyof typeof step])
);

async function withMedia(strapi: Core.Strapi, content: typeof CONTENT): Promise<typeof CONTENT> {
  const heroMedia = await ensureAsset(strapi, HERO_VIDEO);
  const illustration = await ensureAsset(strapi, ILLUSTRATION);
  const capabilityIcons = await Promise.all(CAPABILITY_ICONS.map((name) => ensureAsset(strapi, name)));

  const withMediaBlocks = async (blocks: Block[], locale: string): Promise<Block[]> => {
    const result: Block[] = [];

    for (const block of blocks) {
      switch (block.__component) {
        case 'blocks.hero':
          result.push({ ...block, ...(heroMedia && { backgroundImage: heroMedia }) });
          break;
        case 'blocks.demo-steps':
          result.push({ ...block, steps: buildDemoSteps(locale) });
          if (illustration) result.push({ __component: 'blocks.product-illustration', icon: illustration });
          break;
        case 'blocks.capabilities':
          result.push({
            ...block,
            cards: block.cards.map((card: Block, index: number) => ({
              ...card,
              ...(capabilityIcons[index] && { icon: capabilityIcons[index] }),
            })),
          });
          break;
        case 'blocks.tech-stack':
          result.push(await resolveTechStackBlock(strapi, block));
          break;
        default:
          result.push(block);
      }
    }

    return result;
  };

  // Sequential: locales share assets, and parallel lookups would upload each file twice.
  const localized: Array<[string, Record<string, unknown>]> = [];
  for (const [locale, data] of Object.entries(content)) {
    localized.push([locale, { ...data, blocks: await withMediaBlocks(data.blocks, locale) }]);
  }

  return Object.fromEntries(localized) as typeof CONTENT;
}

export default async function seedHome(strapi: Core.Strapi): Promise<void> {
  await seedI18nSingleType(strapi, UID, await withMedia(strapi, CONTENT), '[seed:home]');
}
