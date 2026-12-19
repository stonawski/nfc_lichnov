import type { ReactNode } from 'react'

import { TeamDot } from '@/components/ui/team-dot'
import { cx } from '@/lib/cx'

/**
 * DESIGN.md v2, 7 (Štítky): fully round, eyebrow 12 px, padding 12×4. A chip is a label, not a
 * control.
 * - light: brand-50, brand-700 text, brand-900 /10 ring. The default; also the team chip.
 * - dark: on dark surfaces.
 * - glass: over a photo.
 * - rank: small green surface with white text (table position).
 * - status: „čeká na zápis", „neuvedeno" (sand-100, ink-500).
 */
export type ChipVariant = 'light' | 'dark' | 'glass' | 'rank' | 'status'

const variants: Record<ChipVariant, string> = {
  light: 'bg-brand-50 text-brand-700 ring-brand-900/10',
  dark: 'bg-white/10 text-white ring-white/16',
  glass: 'bg-white/75 text-brand-900 ring-white/70 backdrop-blur-md',
  rank: 'bg-brand-600 text-white ring-transparent',
  status: 'bg-sand-100 text-ink-500 ring-transparent',
}

/** Shape and type of every chip, without colours (for chips with their own colour sets). */
export const chipBaseClass =
  'inline-flex items-center gap-2 rounded-full px-3 py-1 ring-1 ring-inset type-eyebrow'

export function chipClass(variant: ChipVariant = 'light', className?: string) {
  return cx(chipBaseClass, variants[variant], className)
}

type ChipProps = {
  variant?: ChipVariant
  /** Team slug: puts the team colour dot before the label. */
  team?: string
  className?: string
  children: ReactNode
}

export function Chip({ variant = 'light', team, className, children }: ChipProps) {
  return (
    <span className={chipClass(variant, className)}>
      {team && <TeamDot slug={team} onDark={variant === 'dark'} />}
      {children}
    </span>
  )
}
