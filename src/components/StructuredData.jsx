import { jsonLdText } from '../lib/structuredData.js'

/**
 * Renders schema.org JSON-LD (see src/lib/structuredData.js). It is part of
 * the prerendered HTML that search engines read; browsers ignore it.
 */
export function StructuredData({ data }) {
  return (
    <script
      type="application/ld+json"
      // JSON-LD has to be the raw text of the tag; jsonLdText escapes "<".
      dangerouslySetInnerHTML={{ __html: jsonLdText(data) }}
    />
  )
}
