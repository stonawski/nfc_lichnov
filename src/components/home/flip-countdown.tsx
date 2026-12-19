'use client'

import { useState } from 'react'

import { type CountdownParts, countdownDigits } from '@/lib/countdown'
import { cx } from '@/lib/cx'

const GROUPS = [
  { key: 'days', label: 'Dny' },
  { key: 'hours', label: 'Hod' },
  { key: 'minutes', label: 'Min' },
  { key: 'seconds', label: 'Sek' },
] as const

/**
 * The tile surface: white /7 over brand-900, painted opaque so a falling half hides the digit
 * behind it.
 */
const tileSurface = 'bg-brand-900 bg-linear-to-b from-white/7 to-white/7'

type HalfProps = { half: 'top' | 'bottom'; className?: string; children: string }

/**
 * One half of a digit. The glyph box is as tall as the whole digit, so the top half shows the
 * upper part of the glyph and the bottom half the lower part. Each half turns around the middle.
 */
function Half({ half, className, children }: HalfProps) {
  return (
    <span
      className={cx(
        'absolute inset-x-0 h-1/2 overflow-hidden backface-hidden',
        tileSurface,
        half === 'top' ? 'top-0 origin-bottom' : 'bottom-0 origin-top',
        className,
      )}
    >
      <span
        className={cx(
          'absolute inset-x-0 flex h-[200%] items-center justify-center',
          half === 'top' ? 'top-0' : 'bottom-0',
        )}
      >
        {children}
      </span>
    </span>
  )
}

/**
 * A digit that flips (CSS 3D, 2 × 200 ms) when its value changes: the old top half falls, then
 * the new bottom half lands. Under prefers-reduced-motion the flaps are not rendered and the
 * digit just changes. The first render has no flaps, so the server HTML is the plain digit.
 */
function FlipDigit({ value }: { value: string }) {
  const [shown, setShown] = useState({ current: value, previous: value, flips: 0 })
  // Remember the outgoing digit while rendering (no effect, no extra frame).
  if (shown.current !== value) {
    setShown({ current: value, previous: shown.current, flips: shown.flips + 1 })
  }
  const { current, previous, flips } = shown

  return (
    <span className="relative block h-[1.6em] w-[0.68em]">
      <Half half="top">{current}</Half>
      <Half half="bottom">{current}</Half>
      {flips > 0 && (
        // A new key per change restarts both animations.
        <span key={flips} className="absolute inset-0 perspective-[4em] motion-reduce:hidden">
          <Half half="bottom">{previous}</Half>
          <Half half="top" className="animate-flip-top">
            {previous}
          </Half>
          <Half half="bottom" className="animate-flip-bottom">
            {current}
          </Half>
        </span>
      )}
    </span>
  )
}

/**
 * Flip countdown DNY HOD MIN SEK (DESIGN.md v2, 7, Zápasy na homepage): `type-countdown` digits
 * in tiles of white /7 on brand-900, radius sm, a hairline across the middle, labels as eyebrow
 * `on-dark-muted`. Hidden from screen readers: the card says the kickoff day and time in text.
 */
export function FlipCountdown({ parts, className }: { parts: CountdownParts; className?: string }) {
  const digits = countdownDigits(parts)

  return (
    // Wraps (centred) only when an enlarged text leaves no room for four tiles in the card.
    <div
      aria-hidden="true"
      className={cx('flex flex-wrap items-start justify-center gap-2 md:gap-3', className)}
    >
      {GROUPS.map(({ key, label }) => (
        <span key={key} className="flex flex-col items-center gap-2">
          <span
            className={cx(
              'relative flex overflow-hidden rounded-sm px-[0.14em] type-countdown text-white',
              tileSurface,
            )}
          >
            {/* Keyed from the right, so the units digit stays when days drop below 100. */}
            {[...digits[key]].map((digit, index, all) => (
              <FlipDigit key={all.length - index} value={digit} />
            ))}
            <span className="absolute inset-x-0 top-1/2 h-px bg-brand-900" />
          </span>
          <span className="type-eyebrow text-on-dark-muted">{label}</span>
        </span>
      ))}
    </div>
  )
}
