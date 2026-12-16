'use client'

import { useState } from 'react'

import { type CountdownParts, countdownDigits, countdownText } from '@/lib/countdown'
import { cx } from '@/lib/cx'

const GROUPS = [
  { key: 'days', label: 'Dny' },
  { key: 'hours', label: 'Hod' },
  { key: 'minutes', label: 'Min' },
  { key: 'seconds', label: 'Sek' },
] as const

type HalfProps = { half: 'top' | 'bottom'; className?: string; children: string }

/**
 * One half of a digit tile. The glyph box is as tall as the whole tile, so the top half shows
 * the upper part of the digit and the bottom half the lower part. Each half turns around the
 * tile's middle line.
 */
function Half({ half, className, children }: HalfProps) {
  return (
    <span
      className={cx(
        'absolute inset-x-0 h-1/2 overflow-hidden bg-forest-2 backface-hidden',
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
 * A digit tile that flips (CSS 3D, 400 ms) when its value changes: the old top half falls, then
 * the new bottom half lands. Under prefers-reduced-motion the flaps are not shown and the digit
 * just changes. The first render has no flaps, so the server HTML is the plain digit.
 */
function FlipDigit({ value }: { value: string }) {
  const [shown, setShown] = useState({ current: value, previous: value, flips: 0 })
  // Remember the outgoing digit while rendering (no effect, no extra frame).
  if (shown.current !== value) {
    setShown({ current: value, previous: shown.current, flips: shown.flips + 1 })
  }
  const { current, previous, flips } = shown

  return (
    <span className="relative block h-[1.3em] w-[0.86em] bg-forest-2">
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
      <span className="absolute inset-x-0 top-1/2 h-px bg-forest" />
    </span>
  )
}

/**
 * DESIGN.md section 6 (Karta „Následující zápas"): DNY HOD MIN SEK, two digits each (days up
 * to three), Figtree 900 tabular, 40px desktop / 28px mobile, forest-2 tiles with a hairline
 * across the middle. Screen readers get the remaining time as text, to the minute.
 */
export function FlipCountdown({ parts }: { parts: CountdownParts }) {
  const digits = countdownDigits(parts)

  return (
    <div role="timer" className="text-[28px] md:text-[40px]">
      <p className="sr-only">Do výkopu zbývá {countdownText(parts)}.</p>
      <div
        aria-hidden="true"
        className="flex items-start gap-[0.3em] leading-none font-black text-paper tabular-nums"
      >
        {GROUPS.map(({ key, label }) => (
          <span key={key} className="flex flex-col items-center gap-2.5">
            <span className="flex gap-[0.08em]">
              {/* Keyed from the right, so the units tile stays when days drop below 100. */}
              {[...digits[key]].map((digit, index, all) => (
                <FlipDigit key={all.length - index} value={digit} />
              ))}
            </span>
            <span className="text-eyebrow text-paper/70">{label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
