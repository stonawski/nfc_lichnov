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

/**
 * The admin keeps the v1 text defaults (18 px body, v1 ink) until it moves to design v2.
 * `contents` keeps the header and main as direct flex items of the body.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="contents text-body text-ink">{children}</div>
}
