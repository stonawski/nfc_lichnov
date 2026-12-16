import Image from 'next/image'

import { cx } from '@/lib/cx'

export type ClubMarkSize = 24 | 40 | 56 | 64

const initialsSize: Record<ClubMarkSize, string> = {
  24: 'text-[10px]',
  40: 'text-[15px]',
  56: 'text-[20px]',
  64: 'text-[24px]',
}

/**
 * Up to two initials of the place or club name: legal-form abbreviations (TJ, SK, FK, U9) and
 * lowercase words (pod, n/O) are skipped. "TJ Sokol Ženklava" gives "SŽ", "SK Tichá" gives "T".
 */
export function clubInitials(name: string): string {
  const words = name.split(/[\s/]+/).filter(Boolean)
  const significant = words.filter((word) => /^\p{Lu}/u.test(word) && !/^[\p{Lu}\d.]+$/u.test(word))
  const source = significant.length ? significant : words
  return source
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase('cs'))
    .join('')
}

type ClubMarkProps = {
  /** Club name; the visible name next to the mark carries the meaning, so the mark is decorative. */
  name: string
  logo: string | null
  size?: ClubMarkSize
  className?: string
}

/**
 * Club crest from FAČR, or DESIGN.md's fallback: a forest-2 square with the club's initials in
 * Figtree 800, paper.
 */
export function ClubMark({ name, logo, size = 40, className }: ClubMarkProps) {
  if (logo) {
    return (
      <Image
        src={logo}
        alt=""
        width={size}
        height={size}
        className={cx('shrink-0 object-contain', className)}
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-flex shrink-0 items-center justify-center bg-forest-2 leading-none font-extrabold text-paper',
        initialsSize[size],
        className,
      )}
      style={{ width: size, height: size }}
    >
      {clubInitials(name)}
    </span>
  )
}
