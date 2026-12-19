import type { Metadata, Viewport } from 'next'

import { club } from '@/config/club'
import { isIndexable, SITE_DESCRIPTION } from '@/lib/seo'
import { SITE_URL } from '@/lib/site-url'

import { figtree } from './fonts'
import './globals.css'

/**
 * Defaults for every page. Pages set their own title, description and canonical URL; they
 * leave `openGraph` and `twitter` alone (or bring their own opengraph-image), so the share
 * image from ./opengraph-image.tsx and these fields stay inherited.
 */
export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: `${club.shortName} | Fotbal v Lichnově`,
    template: `%s | ${club.shortName}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: club.shortName,
  openGraph: {
    type: 'website',
    siteName: club.shortName,
    locale: 'cs_CZ',
  },
  twitter: { card: 'summary_large_image' },
  // Only a production build on the club's domain is indexed; previews and local builds are not.
  robots: isIndexable(SITE_URL, process.env.VERCEL_ENV)
    ? { index: true, follow: true }
    : { index: false, follow: false },
}

/** DESIGN.md 2.1: sand-50 is the theme colour. */
export const viewport: Viewport = {
  themeColor: '#faf8f3',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="cs" className={`${figtree.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        {/* DESIGN.md v2, 9: brand-900, white 14 px / 700, radius sm, only visible on focus. */}
        <a
          href="#obsah"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-sm focus:bg-brand-900 focus:px-4 focus:type-button-sm focus:text-white"
        >
          Přeskočit na obsah
        </a>
        {/* Public pages: (site)/layout.tsx. Admin: admin/layout.tsx. Both render <main id="obsah">. */}
        {children}
      </body>
    </html>
  )
}
