'use client'

import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'

import { ButtonLink } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'
import { RetryButton } from '@/components/ui/retry-button'

/**
 * A public page failed to render (pages without their own error.tsx: home, Klub, Kontakt, Nábor).
 * The 404 page's hero with „Zkusit znovu" and the way home; header and footer stay. Never a
 * technical code or a stack trace (DESIGN.md v2, 7, Chybový stav).
 */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <>
      <PageHeader
        eyebrow="Chyba"
        title="Stránku se nepodařilo"
        accent="načíst."
        lead="Něco se pokazilo na naší straně. Zkuste to prosím znovu, nebo pokračujte na úvod."
      >
        <div className="flex flex-wrap gap-3">
          <RetryButton onRetry={retry} />
          <ButtonLink href="/" variant="light" size="sm" iconStart={ArrowLeft}>
            Zpět na úvod
          </ButtonLink>
        </div>
      </PageHeader>
      {/* Room for the photo below 1024 px, which runs on under the hero (as on the 404 page). */}
      <div className="h-60 lg:h-0" />
    </>
  )
}
