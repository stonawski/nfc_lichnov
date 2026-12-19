import type { MetadataRoute } from 'next'

/**
 * Search and sharing rules of the public site: descriptions, which host may be indexed, and
 * robots.txt. Pure functions, unit tested; the routes in src/app use them.
 */

/** Default description (root layout, home page, OG fallbacks). */
export const SITE_DESCRIPTION =
  'Fotbalový klub NFC Lichnov z Lichnova v okrese Nový Jičín. Zápasy, výsledky a tabulky mužů i mládeže, aktuality, fotky a nábor dětí.'

/** The production hosts. Every other host (previews, localhost, the old Workers site) is hidden. */
const PRODUCTION_HOSTS = new Set(['nfclichnov.cz', 'www.nfclichnov.cz'])

/** Length search engines show from a description; longer texts are cut on a word boundary. */
export const DESCRIPTION_LENGTH = 155

/**
 * One line of at most `max` characters for a meta description: whitespace collapsed, a longer
 * text cut at the last space before the limit and ended with „…" (counted in the limit).
 * Returns an empty string for empty input.
 */
export function metaDescription(text: string | null | undefined, max = DESCRIPTION_LENGTH): string {
  const line = (text ?? '').replace(/\s+/g, ' ').trim()
  if (line.length <= max) return line

  const room = line.slice(0, max)
  const space = room.lastIndexOf(' ')
  // One very long word: cut it hard rather than return almost nothing.
  const cut = space > max / 2 ? room.slice(0, space) : room.slice(0, max - 1)
  return `${cut.replace(/[\s,;:.!?\-–(]+$/u, '')}…`
}

/** The host without port and trailing dot, lower case. */
function bareHost(host: string | null | undefined): string {
  return (host ?? '').trim().toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '')
}

export function isProductionHost(host: string | null | undefined): boolean {
  return PRODUCTION_HOSTS.has(bareHost(host))
}

/**
 * Whether pages may be indexed: only a production build (`VERCEL_ENV` unset or „production")
 * whose `NEXT_PUBLIC_SITE_URL` is the club's domain. Previews and local builds send `noindex`.
 */
export function isIndexable(siteUrl: URL, vercelEnv: string | undefined): boolean {
  const production = vercelEnv === undefined || vercelEnv === '' || vercelEnv === 'production'
  return production && isProductionHost(siteUrl.host)
}

/**
 * robots.txt for the requesting host: the club's domain may be crawled except /admin and links
 * the sitemap; any other host (previews, the old Workers site, localhost) is closed.
 */
export function robotsFor(host: string | null | undefined, siteUrl: URL): MetadataRoute.Robots {
  if (!isProductionHost(host)) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: new URL('/sitemap.xml', siteUrl).toString(),
  }
}
