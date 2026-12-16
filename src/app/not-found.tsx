import type { Metadata } from 'next'

import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'
import { PageHeader } from '@/components/page-header'
import { SiteChrome } from '@/components/site-chrome'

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
        title="Stránka nenalezena"
        lead="Odkaz je neplatný, nebo stránka už neexistuje."
      />
      <Container className="pb-16 md:pb-24">
        <ButtonLink href="/" chevron>
          Zpět na úvod
        </ButtonLink>
      </Container>
    </SiteChrome>
  )
}
