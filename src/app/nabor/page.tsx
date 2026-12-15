import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Nábor',
  description: 'Přiveď dítě na fotbal. Nábor nových hráčů do týmů NFC Lichnov.',
}

export default function RecruitmentPage() {
  return <PlaceholderPage title="Nábor" />
}
