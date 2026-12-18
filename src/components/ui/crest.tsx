import Image from 'next/image'

import { clubInitials } from '@/components/matches/club-mark'
import { cx } from '@/lib/cx'

export type CrestSize = 'sm' | 'md' | 'lg'

/** DESIGN.md v2, 4: sm 36 px, md 48 px, lg 64 px (80 px from 640 px). */
const sizes: Record<CrestSize, { box: string; px: number; initials: string }> = {
  sm: { box: 'size-9', px: 36, initials: 'text-[12px]' },
  md: { box: 'size-12', px: 48, initials: 'text-[16px]' },
  lg: { box: 'size-16 sm:size-20', px: 80, initials: 'text-[20px] sm:text-[24px]' },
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
        'inline-flex shrink-0 items-center justify-center rounded-full bg-white p-1 ring-1 ring-sand-200',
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
