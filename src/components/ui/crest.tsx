import Image from 'next/image'

import { cx } from '@/lib/cx'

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

export type CrestSize = 'xs' | 'sm' | 'md' | 'lg'

/**
 * DESIGN.md v2, 4: sm 36 px, md 48 px, lg 64 px (80 px from 640 px); xs 24 px for table rows
 * (7, Tabulka soutěže). Padding is part of the size: 2 px at 24 px, 4 px above.
 */
const sizes: Record<CrestSize, { box: string; px: number; initials: string }> = {
  xs: { box: 'size-6 p-0.5', px: 24, initials: 'text-[0.75rem]' },
  sm: { box: 'size-9 p-1', px: 36, initials: 'text-[0.75rem]' },
  md: { box: 'size-12 p-1', px: 48, initials: 'text-[1rem]' },
  lg: { box: 'size-16 p-1 sm:size-20', px: 80, initials: 'text-[1.25rem] sm:text-[1.5rem]' },
}

type CrestProps = {
  /** Club name. The visible name next to the crest carries the meaning, so it is decorative. */
  name: string
  /** Crest file; without one the club's initials stand in. */
  src: string | null
  size?: CrestSize
  /** Size overrides, such as `size-10 sm:size-12` for the header. */
  className?: string
  /** Above the fold (header): load right away instead of lazily. */
  eager?: boolean
}

/**
 * A club crest in the white circle (DESIGN.md v2, 4): `bg-white p-1 ring-1 ring-sand-200`,
 * `object-contain`. Without a crest: a brand-700 circle with the initials in white 700, never a
 * grey circle or a shield icon.
 */
export function Crest({ name, src, size = 'md', className, eager = false }: CrestProps) {
  const { box, px, initials } = sizes[size]

  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={cx(
          'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-700 leading-none font-bold text-white',
          box,
          initials,
          className,
        )}
      >
        {clubInitials(name)}
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cx(
        // overflow-hidden: square FAČR crests stay inside the circle.
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-sand-200',
        box,
        className,
      )}
    >
      <Image
        src={src}
        alt=""
        width={px}
        height={px}
        loading={eager ? 'eager' : undefined}
        className="size-full object-contain"
      />
    </span>
  )
}

export type CrestTileSize = 'sm' | 'md' | 'lg'

/**
 * Match cards and the match hero (DESIGN.md v2, 7): sm is a 32 px tile with radius sm (strip under
 * the team hero), md a 44 px tile with radius md (match card), lg 64 / 80 px with radius lg
 * (nearest match, match detail).
 */
const tileSizes: Record<CrestTileSize, { box: string; px: number; initials: string }> = {
  sm: { box: 'size-8 rounded-sm p-1', px: 32, initials: 'text-[0.75rem]' },
  md: { box: 'size-11 rounded-md p-1', px: 44, initials: 'text-[0.875rem]' },
  lg: {
    box: 'size-16 rounded-lg p-2 sm:size-20',
    px: 80,
    initials: 'text-[1.25rem] sm:text-[1.5rem]',
  },
}

type CrestTileProps = Omit<CrestProps, 'size' | 'className'> & {
  size?: CrestTileSize
  /** On brand-900: a white /20 ring instead of sand-200. */
  onDark?: boolean
}

/**
 * A club crest on a white tile instead of the circle, as in the match cards. Without a crest the
 * tile is brand-700 with the club's initials in white 700.
 */
export function CrestTile({
  name,
  src,
  size = 'md',
  onDark = false,
  eager = false,
}: CrestTileProps) {
  const { box, px, initials } = tileSizes[size]
  const shell = cx(
    'inline-flex shrink-0 items-center justify-center overflow-hidden ring-1 ring-inset',
    onDark ? 'ring-white/20' : 'ring-sand-200',
    box,
  )

  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={cx(shell, 'bg-brand-700 leading-none font-bold text-white', initials)}
      >
        {clubInitials(name)}
      </span>
    )
  }

  return (
    <span aria-hidden="true" className={cx(shell, 'bg-white')}>
      <Image
        src={src}
        alt=""
        width={px}
        height={px}
        loading={eager ? 'eager' : undefined}
        className="size-full object-contain"
      />
    </span>
  )
}
