import type { Metadata } from 'next'

import { NotFoundContent } from '@/components/not-found-content'

export const metadata: Metadata = {
  title: 'Stránka nenalezena',
  description: 'Hledaná stránka na webu NFC Lichnov neexistuje.',
}

/**
 * `notFound()` from a public page (unknown match, article, gallery or team). It renders inside the
 * (site) layout, which already has the header, main landmark and footer; unknown URLs use the root
 * `app/not-found.tsx` with its own chrome.
 */
export default function SiteNotFound() {
  return <NotFoundContent />
}
