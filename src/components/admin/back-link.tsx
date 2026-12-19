import { ArrowLeft } from 'lucide-react'

import { ButtonLink } from '@/components/ui/button'

/** „Články" or „Galerie" above an editor: the v2 link button with ArrowLeft (DESIGN.md v2, 7). */
export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <ButtonLink href={href} variant="link" size="sm" iconStart={ArrowLeft}>
      {children}
    </ButtonLink>
  )
}
