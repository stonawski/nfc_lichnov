import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'

import { SiteChrome } from '@/components/site-chrome'
import { ButtonLink } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'

export const metadata: Metadata = {
  title: 'Stránka nenalezena',
  description: 'Hledaná stránka na webu NFC Lichnov neexistuje.',
}

/**
 * Unknown URLs and `notFound()` from public pages land here, inside the root layout but outside
 * the (site) layout, so the page brings the public header and footer itself.
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <PageHeader
        eyebrow="Chyba 404"
        title="Stránka"
        accent="nenalezena."
        lead="Odkaz je neplatný, nebo stránka už neexistuje."
      >
        <ButtonLink href="/" iconStart={ArrowLeft}>
          Zpět na úvod
        </ButtonLink>
      </PageHeader>
      {/* Room for the photo below 1024 px, which runs on under the hero. */}
      <div className="h-60 lg:h-0" />
    </SiteChrome>
  )
}
