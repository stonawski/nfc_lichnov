import type { Metadata } from 'next'
import type { ReactNode } from 'react'

/**
 * Everything under /admin: rendered per request (sessions live in cookies), never cached and
 * never indexed. src/proxy.ts adds `X-Robots-Tag` and `Cache-Control: private, no-store`, and
 * robots.txt disallows /admin.
 */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    default: 'Administrace',
    template: '%s | Administrace NFC Lichnov',
  },
  robots: { index: false, follow: false, nocache: true },
}

/** Same v2 text defaults as the public site; the header and main stay flex items of the body. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return children
}
