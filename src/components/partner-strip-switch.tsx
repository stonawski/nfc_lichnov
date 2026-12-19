'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import { partnerStripVariant } from '@/config/partners'

/**
 * Picks the partner strip of the current page (`partnerStripVariant`): the layout renders both
 * variants on the server and passes them in, so only the chosen one reaches the HTML.
 */
export function PartnerStripSwitch({ full, compact }: { full: ReactNode; compact: ReactNode }) {
  const variant = partnerStripVariant(usePathname())
  if (variant === 'full') return full
  if (variant === 'compact') return compact
  return null
}
