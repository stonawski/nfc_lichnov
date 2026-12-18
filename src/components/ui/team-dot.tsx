import { teamColor } from '@/config/teams'
import { cx } from '@/lib/cx'

type TeamDotProps = {
  /** `teams.slug`; unknown teams get brand-900. */
  slug: string
  /** Dark surface: a 2 px white ring, since some team colours are under 3:1 on brand-900. */
  onDark?: boolean
  className?: string
}

/**
 * The 8 px team colour dot (DESIGN.md v2, 2.3). Always next to the team's name: never a surface,
 * never text, never the only carrier of information. Decorative, so hidden from screen readers.
 */
export function TeamDot({ slug, onDark = false, className }: TeamDotProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-block size-2 shrink-0 rounded-full',
        onDark && 'ring-2 ring-white',
        className,
      )}
      style={{ backgroundColor: teamColor(slug) }}
    />
  )
}
