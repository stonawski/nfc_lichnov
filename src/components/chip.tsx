import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

export type ChipVariant = 'green' | 'outline' | 'paper'

/**
 * DESIGN.md section 6 (Štítek): 13px / 700 / uppercase / +0.06em, padding 6×12, no radius.
 * The green chip uses pure black text: ink on club green is only 4.3:1, black is 5.2:1.
 */
const variants: Record<ChipVariant, string> = {
  green: 'bg-club-green px-3 py-1.5 text-[#000]',
  /** Teams. The 1px border eats into the padding to keep the size. */
  outline: 'border border-forest px-[11px] py-[5px] text-forest',
  /** On forest surfaces. */
  paper: 'bg-paper px-3 py-1.5 text-forest',
}

/** Chip styles, also for chips that are buttons (the home page team switcher). */
export function chipClass(variant: ChipVariant = 'green', className?: string) {
  return cx('inline-flex items-center text-eyebrow', variants[variant], className)
}

type ChipProps = {
  variant?: ChipVariant
  className?: string
  children: ReactNode
}

export function Chip({ variant = 'green', className, children }: ChipProps) {
  return <span className={chipClass(variant, className)}>{children}</span>
}
