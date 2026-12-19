import type { MetadataRoute } from 'next'

import { galleryHref } from '@/lib/gallery-view'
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

export type SitemapSources = {
  /** Active teams (`teams.slug`); inactive teams have no page. */
  teams: readonly string[]
  posts: readonly SitemapPost[]
  galleries: readonly SitemapPost[]
}

/** The newer of the two dates, or undefined when neither is a valid date. */
function lastModified(post: SitemapPost): Date | undefined {
  const times = [post.updatedAt, post.publishedAt]
    .map((value) => (value ? Date.parse(value) : Number.NaN))
    .filter((time) => Number.isFinite(time))
  return times.length ? new Date(Math.max(...times)) : undefined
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
  ]
}
