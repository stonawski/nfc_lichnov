import type { MetadataRoute } from 'next'

import { galleryHref } from '@/lib/gallery-view'
import { matchHref } from '@/lib/match-view'
import { articleHref } from '@/lib/news-view'

/**
 * Entries of /sitemap.xml (src/app/sitemap.ts). Pure, unit tested: drafts never get in, even if
 * a query let one through.
 */

/** Public pages without data in the path, most important first. */
export const STATIC_PATHS = [
  '/',
  '/zapasy',
  '/aktuality',
  '/tymy',
  '/galerie',
  '/klub',
  '/klub/historie',
  '/klub/statistiky',
  '/klub/areal',
  '/klub/partneri',
  '/nabor',
  '/kontakt',
  '/ochrana-osobnich-udaju',
] as const

export type SitemapPost = {
  slug: string
  published: boolean
  publishedAt: string | null
  updatedAt: string | null
}

export type SitemapMatch = {
  id: string
  /** `matches.updated_at`: the last time the daily FAČR sync changed the row. */
  updatedAt: string | null
}

export type SitemapSources = {
  /** Active teams (`teams.slug`); inactive teams have no page. */
  teams: readonly string[]
  posts: readonly SitemapPost[]
  galleries: readonly SitemapPost[]
  /** Match detail pages of every state: a fixture page is useful before the match too. */
  matches: readonly SitemapMatch[]
}

/** The newest valid date of `values`, or undefined when none is a valid date. */
function newest(...values: (string | null)[]): Date | undefined {
  const times = values
    .map((value) => (value ? Date.parse(value) : Number.NaN))
    .filter((time) => Number.isFinite(time))
  return times.length ? new Date(Math.max(...times)) : undefined
}

/** The newer of update and publication. */
function lastModified(post: SitemapPost): Date | undefined {
  return newest(post.updatedAt, post.publishedAt)
}

function matchEntries(matches: readonly SitemapMatch[], siteUrl: URL): MetadataRoute.Sitemap {
  return matches
    .filter((match) => match.id)
    .map((match) => {
      const modified = newest(match.updatedAt)
      return {
        url: new URL(matchHref(match), siteUrl).toString(),
        ...(modified && { lastModified: modified }),
      }
    })
}

function postEntries(
  posts: readonly SitemapPost[],
  href: (post: { slug: string }) => string,
  siteUrl: URL,
): MetadataRoute.Sitemap {
  return posts
    .filter((post) => post.published && post.slug)
    .map((post) => {
      const modified = lastModified(post)
      return {
        url: new URL(href(post), siteUrl).toString(),
        ...(modified && { lastModified: modified }),
      }
    })
}

export function sitemapEntries(sources: SitemapSources, siteUrl: URL): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, siteUrl).toString()
  return [
    ...STATIC_PATHS.map((path) => ({ url: url(path) })),
    ...sources.teams.map((slug) => ({ url: url(`/tymy/${encodeURIComponent(slug)}`) })),
    ...postEntries(sources.posts, articleHref, siteUrl),
    ...postEntries(sources.galleries, galleryHref, siteUrl),
    ...matchEntries(sources.matches, siteUrl),
  ]
}
