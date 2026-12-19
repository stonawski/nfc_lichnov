import type { MetadataRoute } from 'next'

import { club } from '@/config/club'

/** Web app manifest: name, colours (DESIGN.md 2.1, sand-50 and brand-900) and the crest icons. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: club.legalName,
    short_name: club.shortName,
    description: 'Zápasy, výsledky, aktuality a fotky fotbalového klubu NFC Lichnov.',
    lang: 'cs',
    start_url: '/',
    display: 'browser',
    background_color: '#faf8f3',
    theme_color: '#faf8f3',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }
}
