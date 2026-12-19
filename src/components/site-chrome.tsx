import type { ReactNode } from 'react'

import { PartnerStrip } from '@/components/partner-strip'
import { PartnerStripSwitch } from '@/components/partner-strip-switch'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

/**
 * Header, main landmark, partner strip (full on the homepage, compact elsewhere, none on
 * /klub/partneri: `partnerStripVariant`) and footer of the public site. Used by the (site) layout
 * and by the root not-found page, which renders outside that layout. The admin has its own shell.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="obsah" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <PartnerStripSwitch
        full={<PartnerStrip variant="full" />}
        compact={<PartnerStrip variant="compact" />}
      />
      <SiteFooter />
    </>
  )
}
