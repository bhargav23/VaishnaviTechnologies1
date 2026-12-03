// Runs after `vite build` and the server build (see package.json). Writes a
// prerendered copy of dist/index.html for each public page, with:
//   - the page's title, description, link-preview tags and canonical URL, so
//     WhatsApp/Facebook/LinkedIn previews show the right details;
//   - the page content itself, so search engines and AI tools that don't run
//     JavaScript see the full page instead of an empty one;
//   - the active catalog projects as JSON, so the catalog and the B.Tech /
//     M.Tech pages list them in the HTML. The browser then loads the live
//     catalog as usual, so a project added later still shows up (and appears
//     in the HTML from the next deploy).
// It also writes one page per active catalog project, to
// dist/route-pages/project/<id>.html. netlify/functions/project-preview.mjs
// serves that file for /project/<id> after checking the project is still
// active; a project added since the last deploy gets the empty shell with
// its title and description instead, until the next deploy.
// netlify.toml serves the other files for the public paths. dist/index.html
// itself stays an empty shell for the signed-in pages and 404s.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { loadEnv } from 'vite'
import {
  DEFAULT_SHARE_IMAGE,
  PAGE_META,
  PRERENDERED_PAGES,
  SITE_URL,
  fullTitle,
  projectMeta,
} from '../src/lib/pageMeta.js'

const DIST = new URL('../dist/', import.meta.url)
const OUT_DIR = new URL('route-pages/', DIST)
const PROJECT_DIR = new URL('project/', OUT_DIR)
const SERVER_ENTRY = new URL('../dist-ssr/entry-server.js', import.meta.url)

const { render } = await import(SERVER_ENTRY)

// Pages whose content comes from the catalog.
const CATALOG_PAGES = new Set(['catalog', 'btech', 'mtech'])

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

// JSON inside <script> must not be able to close the tag.
function scriptJson(value) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll(' ', '\\u2028')
    .replaceAll(' ', '\\u2029')
}

function replaceMeta(html, selector, content) {
  const pattern = new RegExp(`(<meta\\s+${selector}\\s+content=")[^"]*("\\s*\\/?>)`, 'i')
  if (!pattern.test(html)) {
    throw new Error(`index.html is missing <meta ${selector}>`)
  }
  return html.replace(pattern, (_match, prefix, suffix) => `${prefix}${escapeHtml(content)}${suffix}`)
}

// Same query and order as the catalog page. If Supabase can't be reached,
// the pages are still written, just without the project list in the HTML.
async function loadCatalog() {
  const env = loadEnv('production', process.cwd(), 'VITE_')
  const supabaseUrl = env.VITE_SUPABASE_URL
  const anonKey = env.VITE_SUPABASE_ANON_KEY
  if (!supabaseUrl || !anonKey) {
    console.warn('route-pages: Supabase variables not set; pages will not list catalog projects.')
    return null
  }

  const url = new URL('/rest/v1/projects', supabaseUrl)
  // description is only for the project pages; the catalog JSON leaves it out.
  url.searchParams.set('select', 'id,title,degree_level,domain,abstract,tags,description')
  url.searchParams.set('is_active', 'eq.true')
  url.searchParams.set('order', 'degree_level.asc,created_at.desc,title.asc')

  try {
    const response = await fetch(url, {
      headers: { apikey: anonKey, authorization: `Bearer ${anonKey}` },
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) {
      throw new Error(`Supabase responded with ${response.status}`)
    }
    const projects = await response.json()
    console.log(`route-pages: ${projects.length} catalog projects`)
    return projects
  } catch (error) {
    console.warn(`route-pages: could not load the catalog (${error.message}); pages will not list catalog projects.`)
    return null
  }
}

const template = await readFile(new URL('index.html', DIST), 'utf8')
const ROOT = '<div id="root"></div>'
if (!template.includes(ROOT)) {
  throw new Error(`index.html is missing ${ROOT}`)
}

// One page: the template with this page's details and prerendered content.
function renderPage(meta, initialData) {
  const { path, title, description } = meta
  const pageTitle = fullTitle(title)
  const url = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
  // Link previews: the page's own share text and image, if it has them.
  const shareTitle = fullTitle(meta.shareTitle ?? title)
  const shareDescription = meta.shareDescription ?? description
  const image = meta.image ?? DEFAULT_SHARE_IMAGE.image
  const imageAlt = meta.imageAlt ?? DEFAULT_SHARE_IMAGE.imageAlt

  let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(pageTitle)}</title>`)
  html = replaceMeta(html, 'name="description"', description)
  html = replaceMeta(html, 'property="og:title"', shareTitle)
  html = replaceMeta(html, 'property="og:description"', shareDescription)
  html = replaceMeta(html, 'property="og:url"', url)
  html = replaceMeta(html, 'property="og:image"', `${SITE_URL}${image}`)
  html = replaceMeta(html, 'property="og:image:alt"', imageAlt)
  html = replaceMeta(html, 'name="twitter:title"', shareTitle)
  html = replaceMeta(html, 'name="twitter:description"', shareDescription)
  html = replaceMeta(html, 'name="twitter:image"', `${SITE_URL}${image}`)
  html = html.replace(
    '</head>',
    `  <link rel="canonical" href="${escapeHtml(url)}" />\n  </head>`,
  )

  const appHtml = render(path, initialData)
  const dataScript = Object.keys(initialData).length
    ? `<script id="initial-data" type="application/json">${scriptJson(initialData)}</script>\n    `
    : ''
  return html.replace(
    ROOT,
    () => `${dataScript}<div id="root" data-prerendered-path="${escapeHtml(path)}">${appHtml}</div>`,
  )
}

const projects = await loadCatalog()
// The catalog lists, without each project's full description.
const catalog = projects?.map(({ description: _description, ...project }) => project) ?? null
await mkdir(PROJECT_DIR, { recursive: true })

for (const key of PRERENDERED_PAGES) {
  const meta = PAGE_META[key]
  const initialData = catalog && CATALOG_PAGES.has(key) ? { catalog } : {}
  const html = renderPage(meta, initialData)
  await writeFile(new URL(`${key}.html`, OUT_DIR), html)
  console.log(`route-pages: ${meta.path} -> dist/route-pages/${key}.html (${Math.round(html.length / 1024)} kB)`)
}

for (const project of projects ?? []) {
  // IDs come from the database as UUIDs; skip anything else rather than
  // write it into a file name.
  if (!/^[0-9a-f-]{36}$/i.test(project.id)) {
    console.warn(`route-pages: skipping project with unexpected id ${JSON.stringify(project.id)}`)
    continue
  }
  const html = renderPage(projectMeta(project), { project })
  await writeFile(new URL(`${project.id}.html`, PROJECT_DIR), html)
}
if (projects?.length) {
  console.log(`route-pages: ${projects.length} project pages -> dist/route-pages/project/`)
}
