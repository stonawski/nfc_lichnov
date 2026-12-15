import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Galerie',
  description: 'Fotografie ze zápasů, tréninků a klubových akcí NFC Lichnov.',
}

export default function GalleriesPage() {
  return <PlaceholderPage title="Galerie" />
}
