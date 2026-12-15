import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Týmy',
  description: 'Týmy NFC Lichnov od předpřípravky po muže: soupisky, zápasy a tabulky.',
}

export default function TeamsPage() {
  return <PlaceholderPage title="Týmy" />
}
