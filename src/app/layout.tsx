import type { Metadata } from 'next'
import localFont from 'next/font/local'

import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { club } from '@/config/club'

import './globals.css'

// Figtree variable (OFL, see ./fonts/OFL.txt), wght 300 to 900. Upright is preloaded.
const figtree = localFont({
  src: './fonts/Figtree-Variable.woff2',
  weight: '300 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-figtree',
})

// Italic is only for rich-text quotes, so it is not preloaded.
const figtreeItalic = localFont({
  src: './fonts/Figtree-Italic-Variable.woff2',
  weight: '300 900',
  style: 'italic',
  display: 'swap',
  preload: false,
  variable: '--font-figtree-italic',
})

// The header's team list (Supabase) is part of every page: refresh pages at least hourly.
export const revalidate = 3600

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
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
    <html lang="cs" className={`${figtree.variable} ${figtreeItalic.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <a
          href="#obsah"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-paper focus:px-[22px] focus:py-3.5 focus:text-button focus:text-forest"
        >
          Přejít na obsah
        </a>
        <SiteHeader />
        <main id="obsah" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
