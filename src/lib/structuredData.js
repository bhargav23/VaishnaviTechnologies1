// Builders for the schema.org structured data (JSON-LD) on the public pages.
// Search engines read it to show breadcrumbs, prices and business details in
// results. Pages render it with <StructuredData> (src/components), so it is
// part of the prerendered HTML. The business itself (address, hours, phone)
// is described once in index.html under BUSINESS_ID; everything here points
// to it instead of repeating it. Keep this file free of browser and React
// imports.
import { SITE_URL } from './pageMeta.js'

export const BUSINESS_ID = `${SITE_URL}/#business`
const WEBSITE_ID = `${SITE_URL}/#website`

// Same as "areaServed" in index.html.
export const AREA_SERVED = [
  { '@type': 'City', name: 'Kakinada' },
  { '@type': 'State', name: 'Andhra Pradesh' },
]

function absoluteUrl(path) {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

/** One graph holding several items, the form search engines expect per page. */
export function graph(...items) {
  return { '@context': 'https://schema.org', '@graph': items.filter(Boolean) }
}

/** The site itself, for the home page. */
export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: absoluteUrl('/'),
    name: 'Vaishnavi Technologies',
    inLanguage: 'en-IN',
    publisher: { '@id': BUSINESS_ID },
  }
}

/**
 * Breadcrumb trail from the home page, e.g.
 * breadcrumbSchema([['Project catalog', '/catalog'], [project.title, path]]).
 */
export function breadcrumbSchema(trail) {
  const items = [['Home', '/'], ...trail]
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  }
}

/** Question-and-answer pairs, as the pages store them: [[question, answer]]. */
export function faqSchema(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}

/**
 * A service the business offers. `lowPrice` / `highPrice` are rupees; leave
 * them out for services quoted per project. `offers` lists named
 * sub-services ([name, description]) when the page describes several.
 */
export function serviceSchema({ name, serviceType, description, path, lowPrice, highPrice, offers }) {
  return {
    '@type': 'Service',
    name,
    serviceType,
    description,
    url: absoluteUrl(path),
    provider: { '@id': BUSINESS_ID },
    areaServed: AREA_SERVED,
    ...(lowPrice
      ? {
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice,
            ...(highPrice ? { highPrice } : {}),
          },
        }
      : {}),
    ...(offers?.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name,
            itemListElement: offers.map(([offerName, offerDescription]) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: offerName,
                description: offerDescription,
              },
            })),
          },
        }
      : {}),
  }
}

/** Serialises JSON-LD for a <script> tag; "<" is escaped so it can't close the tag. */
export function jsonLdText(data) {
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}
