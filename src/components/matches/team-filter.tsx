import { FilterLinks } from '@/components/ui/filter'
import type { SeasonTeam } from '@/lib/matches'

type TeamFilterProps = {
  teams: SeasonTeam[]
  /** Selected `teams.slug`, null for „Všechny týmy". A slug of no listed team selects nothing. */
  active: string | null
}

/**
 * Plain links to `/zapasy?tym=<slug>`, rendered on the server (DESIGN.md v2, 7, Filtry a
 * záložky): pills with the team dot, the active one with `aria-current="page"`. A scrolling row
 * on mobile, wrapping from 768 px.
 */
export function TeamFilter({ teams, active }: TeamFilterProps) {
  return (
    <FilterLinks
      label="Týmy"
      options={[
        { href: '/zapasy', label: 'Všechny týmy', selected: active === null },
        ...teams.map((team) => ({
          href: `/zapasy?tym=${encodeURIComponent(team.slug)}`,
          label: team.name,
          selected: active === team.slug,
          team: team.slug,
        })),
      ]}
    />
  )
}
