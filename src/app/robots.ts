import type { MetadataRoute } from 'next'

/**
 * robots.txt. The admin is never crawled; its pages also send `noindex` (metadata and the
 * X-Robots-Tag header from src/proxy.ts). Until launch the whole site is `noindex` through the
 * root layout's metadata.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', disallow: '/admin' },
  }
}
