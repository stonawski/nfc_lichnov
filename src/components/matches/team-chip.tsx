import type { MatchTeam } from '@/lib/match-view'
import { cx } from '@/lib/cx'

/**
 * Team label: DESIGN.md chip in the forest outline variant with a 4px stripe in the team colour
 * on the left. The stripe covers the left border.
 */
export function TeamChip({ team, className }: { team: MatchTeam; className?: string }) {
  return (
    <span
      className={cx(
        'relative inline-flex items-center border border-forest py-[5px] pr-[11px] pl-[15px] text-eyebrow whitespace-nowrap text-forest',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -inset-y-px -left-px w-1"
        style={{ backgroundColor: team.color }}
      />
      {team.name}
    </span>
  )
}
