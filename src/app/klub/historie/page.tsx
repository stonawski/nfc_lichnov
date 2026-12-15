import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Historie',
  description: 'Historie fotbalu v Lichnově od založení klubu v roce 1963.',
}

export default function HistoryPage() {
  return <PlaceholderPage title="Historie" eyebrow="Klub" />
}
