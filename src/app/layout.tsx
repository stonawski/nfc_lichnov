import type { Metadata } from 'next'
import localFont from 'next/font/local'

import { club } from '@/config/club'
import { SITE_URL } from '@/lib/site-url'

import './globals.css'

// Figtree variable (OFL, see ./fonts/OFL.txt), the only family (DESIGN.md v2, section 3).
// Weights 400 to 900 are used; the site sets no italics.
const figtree = localFont({
  src: './fonts/Figtree-Variable.woff2',
  weight: '300 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-figtree',
})

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: club.shortName,
    template: `%s | ${club.shortName}`,
  },
  description: 'Oficiální web fotbalového klubu NFC Lichnov, z.s.',
  // Preview phase: keep the new site out of search results until launch.
  robots: {
    index: false,
    follow: false,
  },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="cs" className={`${figtree.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <a
          href="#obsah"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-paper focus:px-[22px] focus:py-3.5 focus:text-button focus:text-forest"
        >
          Přejít na obsah
        </a>
        {/* Public pages: (site)/layout.tsx. Admin: admin/layout.tsx. Both render <main id="obsah">. */}
        {children}
      </body>
    </html>
  )
}
