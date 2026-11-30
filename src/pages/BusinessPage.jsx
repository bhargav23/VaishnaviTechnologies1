import { Link } from 'react-router-dom'
import { HeardFromField, HoneypotField, PhoneField } from '../components/FormFields.jsx'
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  PhoneIcon,
  WhatsAppIcon,
} from '../components/Icons.jsx'
import { StructuredData } from '../components/StructuredData.jsx'
import { useContactForm } from '../hooks/useContactForm.js'
import { useDocumentMeta } from '../hooks/useDocumentMeta.js'
import { trackContactClick } from '../lib/analytics.js'
import { BUSINESS, CONTACT, whatsappUrl } from '../lib/constants.js'
import { LANDING_PAGE_KEYS, PAGE_META } from '../lib/pageMeta.js'
import { businessServices, businessSteps } from '../lib/siteContent.js'
import { breadcrumbSchema, faqSchema, graph, serviceSchema } from '../lib/structuredData.js'

const faqs = [
  [
    'What kinds of businesses do you work with?',
    'Local businesses, clinics, schools and colleges, and startups. If you are not sure we are a fit, ask us on WhatsApp.',
  ],
  [
    'How much does a website or app cost?',
    'Every project is quoted after we understand what you need, so you know the cost before any work starts. Send the form with your requirement and budget range.',
  ],
  [
    'Can you work on a website or system we already have?',
    'Yes. Choose "Technology consulting" in the form and tell us what you have. We can review it and suggest fixes or a plan.',
  ],
  [
    'Where are you located?',
    `We're in ${BUSINESS.addressLine1} ${BUSINESS.addressLine2}, open ${BUSINESS.hoursLong}.`,
  ],
]

function BusinessEnquiryForm() {
  const { form, updateField, submitting, error, success, onSubmit } = useContactForm({
    kind: 'business',
  })

  return (
    <>
      {error ? (
        <div className="error-box" role="alert">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="success-box" role="status">
          Thanks, we&apos;ve received your enquiry and will reply by email with
          next steps. For a faster reply,{' '}
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackContactClick('whatsapp')}
          >
            message us on WhatsApp
          </a>
          .
        </div>
      ) : null}
      <form className="form-grid" onSubmit={onSubmit}>
        <div className="form-row-two">
          <label className="compact-field">
            Name
            <input
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              value={form.name}
              onChange={updateField('name')}
            />
          </label>
          <label className="compact-field">
            Email
            <input
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              value={form.email}
              onChange={updateField('email')}
            />
          </label>
        </div>
        <div className="form-row-two">
          <PhoneField value={form.phone} onChange={updateField('phone')} />
          <label className="compact-field">
            <span>
              Business name <span className="optional">(optional)</span>
            </span>
            <input
              maxLength={80}
              autoComplete="organization"
              value={form.company}
              onChange={updateField('company')}
            />
          </label>
        </div>
        <label className="compact-field">
          What do you need?
          <select required value={form.service} onChange={updateField('service')}>
            <option value="" disabled>
              Choose a service
            </option>
            {businessServices.map((service) => (
              <option key={service.key} value={service.key}>
                {service.label}
              </option>
            ))}
            <option value="other">Something else</option>
          </select>
        </label>
        <HeardFromField value={form.heardFrom} onChange={updateField('heardFrom')} />
        <HoneypotField value={form.website} onChange={updateField('website')} />
        <label className="compact-field">
          Tell us about the project
          <textarea
            required
            maxLength={5000}
            rows={5}
            placeholder="Your goal, budget range, and timeline"
            value={form.message}
            onChange={updateField('message')}
          />
        </label>
        <button className="button-primary button-block" type="submit" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send enquiry'}
        </button>
        <p className="form-note">Open {BUSINESS.hoursShort}</p>
      </form>
    </>
  )
}

// Quoted per project, so no price.
const structuredData = graph(
  serviceSchema({
    name: 'Website development and IT consulting',
    serviceType: 'Website development and technology consulting',
    description:
      'Website development, custom software and web apps, AI and machine learning, cloud and DevOps, and technology consulting for businesses.',
    path: PAGE_META.business.path,
    offers: businessServices.map((service) => [service.label, service.description]),
  }),
  faqSchema(faqs),
  breadcrumbSchema([['Web development & IT consulting', PAGE_META.business.path]]),
)

export function BusinessPage() {
  useDocumentMeta(PAGE_META.business)

  return (
    <div className="home">
      <StructuredData data={structuredData} />
      <section className="bleed home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow eyebrow-mark">For businesses · Kakinada</p>
            <h1>Websites, software, and tech advice for your business.</h1>
            <p className="hero-lead">
              We build websites and custom software for businesses, clinics,
              schools, and startups, and help you choose the right technology
              before you spend on it.
            </p>
            <ul className="check-list">
              {businessServices.map((service) => (
                <li key={service.key}>
                  <CheckIcon />
                  {service.label}
                </li>
              ))}
            </ul>
            <div className="actions-row">
              <a
                className="button-whatsapp"
                href={whatsappUrl()}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackContactClick('whatsapp')}
              >
                <WhatsAppIcon />
                WhatsApp us
              </a>
              <a
                className="phone-link"
                href={CONTACT.phoneHref}
                onClick={() => trackContactClick('phone')}
              >
                <PhoneIcon />
                {CONTACT.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="form-card" id="enquiry">
            <div className="form-card-heading">
              <h2>Tell us about your project</h2>
              <p className="muted">We reply with a scope and quote.</p>
            </div>
            <BusinessEnquiryForm />
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2 className="section-heading">What we do</h2>
        <div className="card-grid card-grid-3">
          {businessServices.map((service) => (
            <article className="card" key={service.key}>
              <span className="card-label card-label-muted">{service.label}</span>
              <h3>{service.title}</h3>
              <p className="muted">{service.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-intro">
          <h2 className="section-heading">How we work</h2>
          <p className="muted">
            Every project is quoted after we understand your requirement, so
            you know the cost before any work starts.
          </p>
        </div>
        <div className="card-grid card-grid-4 grid-4-2-1">
          {businessSteps.map(([title, text], index) => (
            <article className="card" key={title}>
              <span className="card-label card-label-muted">Step {index + 1}</span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section faq-layout">
        <div className="section-intro">
          <h2 className="section-heading">Questions businesses ask</h2>
          <p className="muted">
            Something else?{' '}
            <a
              className="text-link"
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackContactClick('whatsapp')}
            >
              Message us on WhatsApp
            </a>
            .
          </p>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary>
                {question}
                <ChevronDownIcon />
              </summary>
              <p className="muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className="home-section also-see" aria-label="Student services">
        <span className="muted">For students</span>
        <ul>
          {LANDING_PAGE_KEYS.map((key) => (
            <li key={key}>
              <Link className="text-link" to={PAGE_META[key].path}>
                {PAGE_META[key].title} <ArrowRightIcon size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="bleed accent-band">
        <div className="container band-heading">
          <div>
            <h2 className="section-heading">Visit us in Kakinada, or start on WhatsApp.</h2>
            <p>
              {BUSINESS.addressLine1} {BUSINESS.addressLine2} · {BUSINESS.hoursShort}
            </p>
          </div>
          <div className="actions-row">
            <a
              className="button-light"
              href={BUSINESS.directionsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Get directions
            </a>
            <a
              className="button-outline-light"
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackContactClick('whatsapp')}
            >
              <WhatsAppIcon />
              WhatsApp us
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
