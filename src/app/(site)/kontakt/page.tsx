import type { Metadata } from 'next'

import { PlaceholderPage } from '@/components/placeholder-page'

export const metadata: Metadata = {
  title: 'Kontakt',
  description: 'Kontakt na NFC Lichnov: adresa hřiště, e-mail a telefon.',
}

export default function ContactPage() {
  return <PlaceholderPage title="Kontakt" />
}
