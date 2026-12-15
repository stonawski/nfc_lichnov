import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'O klubu',
  description: 'Fotbalový klub NFC Lichnov hraje v Lichnově od roku 1963.',
}

export default function ClubPage() {
  return <PlaceholderPage title="O klubu" eyebrow="Klub" />
}
