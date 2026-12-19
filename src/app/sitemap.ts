import type { MetadataRoute } from 'next'

import { getSitemapGalleries } from '@/lib/galleries'
import { getSitemapMatches } from '@/lib/matches'
import { getSitemapPosts } from '@/lib/news'
import { sitemapEntries } from '@/lib/sitemap-entries'
import { SITE_URL } from '@/lib/site-url'
import { getHomeTeams } from '@/lib/teams'

/** Rebuilt at most hourly; new posts and albums show up within the hour. */
export const revalidate = 3600

/** A failed source leaves its URLs out for this hour instead of failing the whole sitemap. */
async function orEmpty<T>(load: () => Promise<T[]>): Promise<T[]> {
  try {
    return await load()
  } catch (error) {
    console.error(error)
    return []
  }
}

/**
 * /sitemap.xml: static pages, active teams, published posts and galleries, match pages
 * (`sitemapEntries`).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [teams, posts, galleries, matches] = await Promise.all([
    orEmpty(getHomeTeams),
    orEmpty(getSitemapPosts),
    orEmpty(getSitemapGalleries),
    orEmpty(getSitemapMatches),
  ])
  return sitemapEntries(
    { teams: teams.map((team) => team.slug), posts, galleries, matches },
    SITE_URL,
  )
}
