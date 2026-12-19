import { club } from '@/config/club'

/**
 * Structured data (schema.org JSON-LD) for search engines. Pure builders, unit tested. Nothing
 * here carries player names: SportsTeam lists no athletes, whatever the team (CLAUDE.md, Privacy).
 */

type JsonLdValue = string | number | boolean | null | JsonLdObject | JsonLdValue[]
export type JsonLdObject = { [key: string]: JsonLdValue | undefined }

/**
 * JSON for a `<script type="application/ld+json">`. Every "<" is escaped as <, so text
 * from the database (a title with "</script>") cannot close the script element.
 */
export function jsonLdScript(data: JsonLdObject | JsonLdObject[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/** Stable id of the club node, so pages can point to it instead of repeating it. */
export function clubId(siteUrl: URL): string {
  return new URL('/#klub', siteUrl).toString()
}

/** The club as SportsOrganization (home page). */
export function clubJsonLd(siteUrl: URL): JsonLdObject {
  const url = (path: string) => new URL(path, siteUrl).toString()
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsOrganization',
    '@id': clubId(siteUrl),
    name: club.shortName,
    legalName: club.legalName,
    url: url('/'),
    logo: url('/brand/nfc-logo.png'),
    sport: 'Fotbal',
    foundingDate: String(club.founded),
    identifier: { '@type': 'PropertyValue', propertyID: 'IČO', value: club.ico },
    email: club.email,
    telephone: `+420 ${club.phone}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: club.address.street,
      postalCode: club.address.zip,
      addressLocality: club.address.city,
      addressRegion: 'Moravskoslezský kraj',
      addressCountry: 'CZ',
    },
    geo: { '@type': 'GeoCoordinates', latitude: club.gps.lat, longitude: club.gps.lng },
    sameAs: Object.values(club.socials),
  }
}

/** A team page as SportsTeam of the club. Deliberately without athletes. */
export function teamJsonLd(team: { name: string; path: string }, siteUrl: URL): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsTeam',
    name: `${club.shortName} ${team.name}`,
    sport: 'Fotbal',
    url: new URL(team.path, siteUrl).toString(),
    parentOrganization: { '@id': clubId(siteUrl) },
  }
}

export type ArticleLd = {
  title: string
  description: string
  path: string
  image: string | null
  publishedAt: string | null
  updatedAt: string | null
}

/** A post as NewsArticle, published by the club. */
export function articleJsonLd(post: ArticleLd, siteUrl: URL): JsonLdObject {
  const url = new URL(post.path, siteUrl).toString()
  const modified = post.updatedAt ?? post.publishedAt
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    inLanguage: 'cs',
    ...(post.image && { image: [new URL(post.image, siteUrl).toString()] }),
    ...(post.publishedAt && { datePublished: post.publishedAt }),
    ...(modified && { dateModified: modified }),
    author: {
      '@type': 'SportsOrganization',
      name: club.shortName,
      url: new URL('/', siteUrl).toString(),
    },
    publisher: { '@id': clubId(siteUrl) },
  }
}

export type Crumb = { name: string; path: string }

/** BreadcrumbList; the home page is always the first crumb. */
export function breadcrumbJsonLd(crumbs: readonly Crumb[], siteUrl: URL): JsonLdObject {
  const trail: Crumb[] = [{ name: 'Úvod', path: '/' }, ...crumbs]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, siteUrl).toString(),
    })),
  }
}
