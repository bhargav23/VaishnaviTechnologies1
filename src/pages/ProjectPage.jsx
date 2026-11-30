import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta.js'
import { CheckIcon } from '../components/Icons.jsx'
import { StructuredData } from '../components/StructuredData.jsx'
import { PROJECT_PACKAGES, degreeLabel, isUuid } from '../lib/constants.js'
import { useInitialData } from '../lib/initialData.js'
import { PAGE_META, projectMeta } from '../lib/pageMeta.js'
import { breadcrumbSchema, graph } from '../lib/structuredData.js'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

function NotFoundMessage() {
  return (
    <section className="page-header">
      <h1>Project not found</h1>
      <p className="page-lead">
        This project may have been removed or the link is incorrect.
      </p>
      <div className="actions-row">
        <Link className="button-primary" to="/catalog">
          Browse the catalog
        </Link>
        <Link className="button-secondary" to="/inquire">
          Request mentorship
        </Link>
      </div>
    </section>
  )
}

export function ProjectPage() {
  const { projectId } = useParams()
  // A malformed ID can never match a project; skip the query (Supabase would
  // reject it with a raw "invalid input syntax for type uuid" error).
  const validId = isUuid(projectId)
  // The prerendered page (scripts/route-pages.mjs) carries the project as it
  // was at build time, so it shows (and search engines see) the project
  // straight away; the effect below then loads the live copy.
  const initialProject = useInitialData('project')
  const builtProject = initialProject?.id === projectId ? initialProject : null
  const [project, setProject] = useState(builtProject)
  const [loading, setLoading] = useState(isSupabaseConfigured && !builtProject)
  const [error, setError] = useState('')
  // With the build-time copy on screen, a failed refresh can stay quiet.
  const quietRefresh = useRef(Boolean(builtProject))

  useEffect(() => {
    if (!validId || !isSupabaseConfigured || !supabase) {
      return undefined
    }

    let alive = true
    const loadProject = async () => {
      const { data, error: queryError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .eq('is_active', true)
        .maybeSingle()

      if (!alive) {
        return
      }

      if (!queryError) {
        setProject(data)
      } else if (!quietRefresh.current) {
        setError('We could not load this project right now. Please try again shortly.')
      }
      quietRefresh.current = false
      setLoading(false)
    }

    loadProject()
    return () => {
      alive = false
    }
  }, [projectId, validId])

  const meta = project ? projectMeta(project) : null
  useDocumentMeta({
    title: meta ? meta.title : 'Project Details',
    description: meta?.description,
    path: `/project/${projectId}`,
    noindex: !project,
  })

  if (!validId) {
    return <NotFoundMessage />
  }

  if (loading) {
    return <p className="muted">Loading project details...</p>
  }

  if (error) {
    return <p className="error-box">{error}</p>
  }

  if (!project) {
    return <NotFoundMessage />
  }

  const pkg = PROJECT_PACKAGES[project.degree_level] ?? PROJECT_PACKAGES.btech
  const structuredData = graph(
    breadcrumbSchema([
      ['Project catalog', PAGE_META.catalog.path],
      [project.title, meta.path],
    ]),
  )

  return (
    <section className="project-layout">
      <StructuredData data={structuredData} />
      <article className="card project-hero-card">
        <div className="card-meta">
          {project.degree_level ? (
            <span className="pill">{degreeLabel(project.degree_level)}</span>
          ) : null}
          {project.domain ? (
            <span className="muted">{project.domain}</span>
          ) : null}
        </div>
        <h1>{project.title}</h1>
        <p className="muted">{project.abstract}</p>
        <p>{project.description}</p>
        <div className="tag-row">
          {project.tags?.length ? (
            project.tags.map((tag) => (
              <span className="soft-pill" key={tag}>
                {tag}
              </span>
            ))
          ) : (
            <span className="muted">Technologies not listed</span>
          )}
        </div>
        <div className="actions-row">
          <Link className="button-primary" to={`/inquire?projectId=${project.id}`}>
            Request mentorship
          </Link>
          <Link className="button-secondary" to="/catalog">
            Back to catalog
          </Link>
        </div>
      </article>
      <aside className="project-sidebar">
        <article className="card elevated-card">
          <h2 className="card-title">What you get</h2>
          <ul className="check-list">
            {pkg.included.map((item) => (
              <li key={item}>
                <CheckIcon size={16} />
                {item}
              </li>
            ))}
          </ul>
        </article>
        <article className="card elevated-card">
          <h2 className="card-title">Price</h2>
          <p className="project-price">{pkg.price}</p>
          <p className="muted">{pkg.priceNote}</p>
          <Link className="text-link" to="/#pricing">
            See pricing and add-ons
          </Link>
        </article>
        <article className="card elevated-card">
          <h2 className="card-title">Best suited for</h2>
          <p className="muted">{pkg.suitedFor(project.domain || 'CSE')}</p>
        </article>
      </aside>
    </section>
  )
}
