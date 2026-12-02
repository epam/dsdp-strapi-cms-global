import type { Core } from '@strapi/strapi';
import { ensureAsset, seedI18nSingleType } from './_helpers';

const UID = 'api::about.about';

const SCORE_DESCRIPTION = 'DRDP is developed and delivered by **EPAM Systems** — a global technology company with over 30 years of software engineering heritage. EPAM helps the world\'s leading organizations reimagine their business through a digital lens, combining deep engineering expertise with strategic consulting, design thinking, and innovation. We are not a software vendor. We are a transformation partner.\n\nWith a presence in **55+ countries** and a team of **62,850+ specialists**, EPAM works with **345+ Forbes Global 2000 companies** across industries — including governments, ministries, and public sector digital transformation agencies worldwide.\n\nOur **dedicated GovTech practice** works directly with governments, digital transformation agencies, and enterprise teams. DRDP is not what we sell — it is what we build together with you.';

const INTRO_IMAGE = 'about_digit_img.png';
const LEADER_PHOTOS = [
  'leadership1.png',
  'leadership2.png',
  'leadership3.png',
  'leadership4.png',
  'leadership5.png',
];

const CONTENT = {
  en: {
    title: 'We Build the Platform That Turns Government Bureaucracy\nInto **Digital Services**',
    description: 'DRDP (Digital Register Development Platform) is a modular low-code platform by EPAM Systems — purpose-built for governments and enterprises that want real digital transformation, not just a web interface on top of old processes.',
    scoreTitle: 'EPAM Systems — Your Digital Transformation Partner',
    scoreDescription: SCORE_DESCRIPTION,
    scores: [
      { scoreName: 'Countries', value: '55+' },
      { scoreName: 'Specialists', value: '62,850+' },
      { scoreName: 'Forbes Global 2000 companies', value: '345+' },
    ],
    leadershipSection: {
      title: 'Meet the EPAM Leadership GovTech Team',
      previousLabel: 'Previous leaders',
      nextLabel: 'Next leaders',
      leaders: [
        { name: 'Yury Antaniuk',        role: 'VP, GDO Office' },
        { name: 'Dzmitry Rytvinski',    role: 'Principal, Business Consulting' },
        { name: 'Viacheslav Protsenko', role: 'Director, Delivery Management' },
        { name: 'Natallia Karpeyeva',   role: 'Director, Talent Development' },
        { name: 'Andrei Shubadziorau',  role: 'Principal, Business Consulting' },
      ],
    },
    phasesSection: {
      title: 'From Problem Framing to Live Registry:\nSeven Phases, One Partnership',
      description: 'We don\'t sell a license and disappear. We build it together with your team, one step at a time.',
      hint: '💡 You receive full ownership of the result: your data, your code, your team runs it independently.',
      phases: [
        { title: 'Prepare',           text: 'Framing & Planning — Define scope, goals, and stakeholders' },
        { title: 'Discovery',         text: 'Context Exploration — Understand the organization\'s context, stakeholder interviews, transformation goals' },
        { title: 'Process Discovery', text: 'As-Is Mapping — Deep-dive into current processes, identify pain points, build as-is picture' },
        { title: 'Interpretation',    text: 'Research & Findings — Shape problem statement and requirements' },
        { title: 'Ideation',          text: 'Concept Generation & Prototyping — Design the DRDP solution, prototype processes' },
        { title: 'Develop',           text: 'Refinements & MVP Release — Build and release MVP, iterations, feedback loop' },
        { title: 'Implement',         text: 'Manage, Install, Adapt & Reskill — Deploy, train your team, provide ongoing support' },
      ],
    },
    informationSection: {
      title: 'Our Mission: Real Digital Transformation,\nNot a Digital Illusion',
      description: 'For decades, organizations have invested billions in "digitalization." The result: hundreds of isolated systems, each with its own data, its own vendor, its own budget. A citizen still visits five offices — they just do it in a browser now.\n\nDRDP is not another off-the-shelf product. It is the practical output of years of working side by side with governments, ministries, and enterprises — building the infrastructure that makes genuine digital transformation possible: fast, sovereign, and maintainable by your own team.',
    },
    ctaSection: {
      title: 'Ready to start your transformation journey?',
      button: { label: 'Contact us', link: '/contact-us', isExternal: false },
    },
    valuesSection: {
      title: 'What makes us different:',
      hint: '💡 EPAM doesn\'t replace your IT department — we strengthen it. Your data. Your code. Your team.',
      valueCards: [
        { title: 'Open source', description: 'zero licensing fees, zero vendor lock-in from day one' },
        { title: 'Knowledge transfer model', description: 'your team maintains the system independently after delivery' },
        { title: 'Full-spectrum delivery', description: 'from strategic framing to production deployment and team enablement' },
        { title: 'Global + local', description: 'our teams are where you build transformation, not just at headquarters' },
      ],
    },
  },
};

export default async function seedAbout(strapi: Core.Strapi): Promise<void> {
  const introImage = await ensureAsset(strapi, INTRO_IMAGE);
  const leaderPhotos = await Promise.all(LEADER_PHOTOS.map((f) => ensureAsset(strapi, f)));

  const content = {
    en: {
      ...CONTENT.en,
      informationSection: {
        ...CONTENT.en.informationSection,
        ...(introImage && { image: introImage }),
      },
      leadershipSection: {
        ...CONTENT.en.leadershipSection,
        leaders: CONTENT.en.leadershipSection.leaders.map((leader, i) => ({
          ...leader,
          ...(leaderPhotos[i] && { photo: leaderPhotos[i] }),
        })),
      },
    },
  };

  await seedI18nSingleType(strapi, UID, content, '[seed:about]', {
    isSeeded: (existing) => existing.scoreTitle != null && existing.informationSection != null && existing.phasesSection != null && existing.valuesSection != null && existing.leadershipSection != null,
  });
}
