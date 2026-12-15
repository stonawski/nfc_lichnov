import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Aktuality',
  description: 'Novinky, reportáže ze zápasů a pozvánky na akce NFC Lichnov.',
}

export default function NewsPage() {
  return <PlaceholderPage title="Aktuality" />
}
