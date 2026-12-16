import { FilterLinks } from '@/components/filter-links'
import type { SeasonTeam } from '@/lib/matches'

type TeamFilterProps = {
  teams: SeasonTeam[]
  /** Selected `teams.slug`; undefined for "Vše". */
  active: string | undefined
}

/** Plain links to `/zapasy?tym=<slug>`, rendered on the server. The active one is underlined. */
export function TeamFilter({ teams, active }: TeamFilterProps) {
  return (
    <FilterLinks
      label="Týmy"
      options={[
        { href: '/zapasy', label: 'Vše', selected: active === undefined },
        ...teams.map((team) => ({
          href: `/zapasy?tym=${encodeURIComponent(team.slug)}`,
          label: team.name,
          selected: active === team.slug,
        })),
      ]}
    />
  )
}
