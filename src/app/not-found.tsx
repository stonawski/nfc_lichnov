import type { Metadata } from 'next'

import { NotFoundContent } from '@/components/not-found-content'
import { SiteChrome } from '@/components/site-chrome'

export const metadata: Metadata = {
  title: 'Stránka nenalezena',
  description: 'Hledaná stránka na webu NFC Lichnov neexistuje.',
}

/**
 * Unknown URLs land here, inside the root layout but outside the (site) layout, so the page
 * brings the public header and footer itself. `notFound()` from a public page renders
 * `(site)/not-found.tsx` instead, which must not add the chrome a second time.
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  )
}
