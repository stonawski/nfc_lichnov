import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Zápasy',
  description: 'Program a výsledky zápasů všech týmů NFC Lichnov.',
}

export default function MatchesPage() {
  return <PlaceholderPage title="Zápasy" />
}
