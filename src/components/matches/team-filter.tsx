import Link from 'next/link'

import { cx } from '@/lib/cx'
import type { SeasonTeam } from '@/lib/matches'

type TeamFilterProps = {
  teams: SeasonTeam[]
  /** Selected `teams.slug`; undefined for "Vše". */
  active: string | undefined
}

const linkClass =
  'text-button underline-offset-[6px] decoration-2 hover:underline hover:decoration-ink/40'
const activeClass = 'underline decoration-club-green hover:decoration-club-green'

/** Plain links to `/zapasy?tym=<slug>`, rendered on the server. The active one is underlined. */
export function TeamFilter({ teams, active }: TeamFilterProps) {
  const options = [
    { href: '/zapasy', label: 'Vše', selected: active === undefined },
    ...teams.map((team) => ({
      href: `/zapasy?tym=${encodeURIComponent(team.slug)}`,
      label: team.name,
      selected: active === team.slug,
    })),
  ]

  return (
    <nav aria-label="Týmy">
      <ul className="flex flex-wrap gap-x-6 gap-y-4">
        {options.map((option) => (
          <li key={option.href}>
            <Link
              href={option.href}
              aria-current={option.selected ? 'page' : undefined}
              className={cx(linkClass, option.selected && activeClass)}
            >
              {option.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
