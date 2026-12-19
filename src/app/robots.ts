import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'

import { robotsFor } from '@/lib/seo'
import { SITE_URL } from '@/lib/site-url'

/**
 * robots.txt per requesting host (`robotsFor`): the club's domain may be crawled except /admin
 * and links the sitemap; previews, the old Workers site and localhost are closed. The admin also
 * sends `noindex` (metadata and the X-Robots-Tag header from src/proxy.ts).
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get('host')
  return robotsFor(host, SITE_URL)
}
