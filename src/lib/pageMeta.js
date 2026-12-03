// Titles and descriptions for the public pages. Used by the pages at runtime
// (useDocumentMeta) and by scripts/route-pages.mjs at build time, which
// writes a copy of index.html for each page so link previews on WhatsApp,
// Facebook and LinkedIn show the right title. Keep this file free of browser
// and React imports: it also runs in Node.

export const SITE_NAME = 'Vaishnavi Technologies'
export const SITE_URL = 'https://vaishnavitech.in'

export function fullTitle(title) {
  return title ? `${title} | ${SITE_NAME}` : SITE_NAME
}

// Link-preview image (1200x630, in public/) for pages that don't set their
// own `image` and `imageAlt`. index.html carries the same defaults.
export const DEFAULT_SHARE_IMAGE = {
  image: '/og-home.png',
  imageAlt:
    'Vaishnavi Technologies, Kakinada: CSE projects for B.Tech, M.Tech and Ph.D. students, and websites, web apps and IT consulting for businesses. Call or WhatsApp 99895 72748.',
}

// Each page: path, title and description for search results. Optional:
// shareTitle and shareDescription for link previews when they should differ
// from the search ones, and image and imageAlt for a page's own preview image.
export const PAGE_META = {
  home: {
    path: '/',
    title: 'B.Tech, M.Tech & PhD CSE Projects in Kakinada',
    description:
      'Final year B.Tech and M.Tech CSE projects and PhD research guidance in Kakinada: source code, report, PPT and viva preparation. Projects from ₹1,500.',
    // Link previews (WhatsApp, Facebook, LinkedIn) cover both halves of the
    // business; the search title and description above stay on what
    // students search for.
    shareTitle: 'CSE Projects, Websites & IT Consulting in Kakinada',
    shareDescription:
      'B.Tech, M.Tech and PhD project and research mentorship with code, report, PPT and viva preparation, plus websites, web apps and IT consulting for businesses.',
  },
  catalog: {
    path: '/catalog',
    title: 'CSE Final Year Project Ideas for B.Tech & M.Tech',
    description:
      'Browse B.Tech and M.Tech CSE final year project ideas in machine learning, web development, cyber security and more, with code, report, PPT and viva support.',
  },
  inquire: {
    path: '/inquire',
    title: 'Request Mentorship',
    description:
      'Submit your B.Tech, M.Tech or PhD project or research requirement and get matched with the right mentorship track: catalog, custom-built, or guided support.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Us & Directions, Kakinada',
    description:
      'Call, WhatsApp or visit Vaishnavi Technologies in Cheediga, Kakinada (Mon–Sat, 10 AM – 7 PM) about B.Tech, M.Tech and PhD projects or business services.',
  },
  // Landing pages for what students search for (see src/pages/LandingPage.jsx).
  btech: {
    path: '/btech-cse-projects',
    title: 'B.Tech CSE & IT Final Year Projects in Kakinada',
    description:
      'Mini and major B.Tech CSE and IT final year projects in Kakinada, with working source code, project report, PPT and viva preparation. From ₹1,500.',
  },
  mtech: {
    path: '/mtech-cse-projects',
    title: 'M.Tech CSE Projects & Thesis Guidance in Kakinada',
    description:
      'Thesis-level M.Tech CSE projects in Kakinada with research paper mentoring, similarity check, thesis documentation, PPT and viva preparation. From ₹10,000.',
  },
  business: {
    path: '/web-development-it-consulting',
    title: 'Website Development & IT Consulting in Kakinada',
    description:
      'Website development, custom software and web apps, AI and cloud solutions, and technology consulting for businesses in Kakinada. Quoted per project.',
    image: '/og-business.png',
    imageAlt:
      'Vaishnavi Technologies, Kakinada: websites and software built for your business. Websites and web apps, custom software, AI and cloud solutions, IT consulting. Call or WhatsApp 99895 72748.',
  },
  phd: {
    path: '/phd-research-guidance',
    title: 'PhD Research Guidance for CSE Scholars in Kakinada',
    description:
      'Research guidance for computer science PhD scholars: problem selection, literature review, experiment design, paper mentoring, journal selection and thesis preparation.',
  },
}

const DEGREE_NAMES = { btech: 'B.Tech', mtech: 'M.Tech', phd: 'PhD' }

function truncate(text, maxLength) {
  if (!text || text.length <= maxLength) {
    return text
  }
  return `${text.slice(0, maxLength - 1).trimEnd()}…`
}

/**
 * Title and description for a catalog project page, e.g. "Crop Disease
 * Detection Using Deep Learning – B.Tech Machine Learning Project". Used by
 * the page itself and by scripts/route-pages.mjs; the fallback in
 * netlify/functions/project-preview.mjs builds the same title, so keep the
 * two in step.
 */
export function projectMeta(project) {
  const degree = DEGREE_NAMES[project.degree_level] ?? String(project.degree_level ?? '').toUpperCase()
  const kind = [degree, project.domain, 'Project'].filter(Boolean).join(' ')
  return {
    path: `/project/${project.id}`,
    title: `${project.title} – ${kind}`,
    description: truncate(
      project.abstract ||
        `${kind} with source code, report, PPT and viva preparation from Vaishnavi Technologies.`,
      155,
    ),
  }
}

// Landing pages, in display order (content in src/pages/LandingPage.jsx).
export const LANDING_PAGE_KEYS = ['btech', 'mtech', 'phd']

// Public pages that scripts/route-pages.mjs prerenders, in sitemap order.
// Each needs a rewrite in netlify.toml and an entry in the sitemap.
export const PRERENDERED_PAGES = [
  'home',
  'catalog',
  'btech',
  'mtech',
  'phd',
  'business',
  'inquire',
  'contact',
]
