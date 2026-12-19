import { ArrowLeft } from 'lucide-react'

import { ButtonLink } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'

/**
 * Body of the 404 page: hero with the way home. `app/not-found.tsx` (unknown URLs, outside the
 * (site) layout) wraps it in `SiteChrome`; `app/(site)/not-found.tsx` (`notFound()` from a public
 * page) renders it bare, because the (site) layout already brings header, main and footer.
 */
export function NotFoundContent() {
  return (
    <>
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
    </>
  )
}
