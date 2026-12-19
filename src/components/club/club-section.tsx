import type { ReactNode } from 'react'

import { Container } from '@/components/ui/container'
import { cx } from '@/lib/cx'

/**
 * A section of a club page: white or sand-100, 64 / 96 px above and below, labelled by its H2
 * (DESIGN.md v2, 6.1 and 7, Klubové stránky).
 */
export function ClubSection({
  id,
  tone,
  children,
}: {
  /** Id of the section's H2. */
  id: string
  tone: 'white' | 'sand'
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className={cx('py-16 md:py-24', tone === 'white' ? 'bg-white' : 'bg-sand-100')}
    >
      <Container>{children}</Container>
    </section>
  )
}
