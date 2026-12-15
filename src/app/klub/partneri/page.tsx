import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Partneři',
  description: 'Partneři a sponzoři, kteří podporují NFC Lichnov.',
}

export default function PartnersPage() {
  return <PlaceholderPage title="Partneři" eyebrow="Klub" />
}
