// Service, pricing and research-track content shared by the home page and
// the B.Tech / M.Tech / PhD landing pages, so prices and wording stay in step.

export const services = [
  {
    label: 'Catalog projects',
    title: 'Start from a tested project',
    description:
      'Pick a project from our catalog and customise it to your requirement, with source code, report, PPT, and viva preparation for mini and major projects.',
  },
  {
    label: 'Custom-built projects',
    title: 'Built around your requirement',
    description:
      'Custom domain selection, unique feature combinations, and an implementation you can explain and defend in your final-year evaluation.',
  },
  {
    label: 'Guidance-only mentorship',
    title: 'Coach the student to build it',
    description:
      'Idea validation, documentation support, review checkpoints, and mentoring while the student writes the code.',
  },
]

export const researchStages = [
  'Problem selection',
  'Literature review',
  'Experiment design',
  'Paper mentoring',
  'Journal selection',
  'Thesis preparation',
]

export const projectTiers = [
  {
    tier: 'Basic',
    price: '₹1,500 – ₹3,000',
    scope: 'Simple CRUD apps, basic ML models, and standard documentation.',
    bestFor: 'B.Tech mini projects',
  },
  {
    tier: 'Standard',
    price: '₹4,000 – ₹8,000',
    scope: 'Real datasets, functional UI, deployment-ready build, PPT and report.',
    bestFor: 'B.Tech major projects',
  },
  {
    tier: 'Premium',
    price: '₹10,000 – ₹30,000+',
    scope: 'Research-oriented systems, paper mentoring, similarity check, and viva prep.',
    bestFor: 'M.Tech thesis projects',
  },
]

export const addOns = [
  ['Similarity check report', '₹300 – ₹600'],
  ['Video demo / code walkthrough for viva', '₹500 – ₹1,000'],
  ['1-on-1 viva prep / mock defense session', '₹500 – ₹1,500'],
  ['Research paper mentoring (per paper)', '₹3,000 – ₹8,000'],
  ['Journal selection & submission guidance', '₹5,000 – ₹15,000'],
  ['Rush delivery (under 5 days)', '+20% of base price'],
]

// Technology services for businesses (src/pages/BusinessPage.jsx). The key is
// what the enquiry form's "What do you need?" select stores; labels can change.
export const businessServices = [
  {
    key: 'website',
    label: 'Website development',
    title: 'Websites that bring in enquiries',
    description:
      'Business websites and landing pages that load fast on phones, show up on Google, and send enquiries straight to you.',
  },
  {
    key: 'software',
    label: 'Custom software & web apps',
    title: 'Software built around how you work',
    description:
      'Booking and order systems, dashboards, admin portals, and internal tools, built for your process instead of a generic template.',
  },
  {
    key: 'ai',
    label: 'AI & machine learning',
    title: 'Put your data to work',
    description:
      'Image recognition, prediction, document processing, and automation of repetitive work, from first prototype to working system.',
  },
  {
    key: 'cloud',
    label: 'Cloud & DevOps',
    title: 'Reliable hosting and deployment',
    description:
      'Move your applications to the cloud and set up automated deployments, monitoring, and backups.',
  },
  {
    key: 'consulting',
    label: 'Technology consulting',
    title: 'Advice before you spend',
    description:
      'An outside view on which tools to use, what to build or buy, and how to plan a technology project, plus reviews of systems you already have.',
  },
]

export const businessSteps = [
  ['Tell us what you need', 'Share your goal, budget range, and timeline using the form or on WhatsApp.'],
  ['Get a clear proposal', 'We reply with the scope, timeline, and a quote before any work starts.'],
  ['Build with check-ins', 'You see the work as it progresses and give feedback along the way.'],
  ['Launch', 'We put it live and show your team how to use it.'],
]
