/**
 * Public origin of the site (`NEXT_PUBLIC_SITE_URL`, written out literally so Next.js inlines
 * it), for metadata and for links that leave the site, such as share links.
 */
export const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')

/** Absolute URL of a path on this site: "/aktuality/x" gives "https://…/aktuality/x". */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString()
}
