import { type JsonLdObject, jsonLdScript } from '@/lib/json-ld'

/** Structured data for search engines; `jsonLdScript` escapes "<" so the script cannot break out. */
export function JsonLd({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  return (
    <script
      type="application/ld+json"
      // Escaped JSON, not HTML from the database: see jsonLdScript.
      dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }}
    />
  )
}
