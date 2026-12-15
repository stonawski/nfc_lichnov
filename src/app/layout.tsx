import type { Metadata } from 'next'
import localFont from 'next/font/local'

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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'NFC Lichnov',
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
      <body>{children}</body>
    </html>
  )
}
