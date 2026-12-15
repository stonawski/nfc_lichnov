import type { Metadata } from 'next'

import { Container } from '@/components/container'
import { MatchList } from '@/components/matches/match-list'
import { TeamFilter } from '@/components/matches/team-filter'
import { PageHeader } from '@/components/page-header'
import type { MatchView } from '@/lib/match-view'
import { type SeasonTeam, getSeasonMatches, getSeasonTeams } from '@/lib/matches'

export const metadata: Metadata = {
  title: 'Zápasy',
  description: 'Program a výsledky zápasů všech týmů NFC Lichnov.',
}

type Season = { teams: SeasonTeam[]; active: string | undefined; matches: MatchView[] }

/** The `?tym=` filter is read per request; the match data itself is cached for five minutes. */
async function loadSeason(requested: string | undefined): Promise<Season | null> {
  try {
    const teams = await getSeasonTeams()
    // An unknown slug shows every team rather than an empty page.
    const active = teams.find((team) => team.slug === requested)?.slug
    return { teams, active, matches: await getSeasonMatches(active) }
  } catch (error) {
    console.error(error)
    return null
  }
}

export default async function MatchesPage({ searchParams }: PageProps<'/zapasy'>) {
  const { tym } = await searchParams
  const season = await loadSeason(typeof tym === 'string' ? tym : undefined)

  return (
    <>
      <PageHeader title="Zápasy" />
      <Container className="pb-16 md:pb-24">
        {!season ? (
          <p>Zápasy se teď nepodařilo načíst.</p>
        ) : (
          <>
            {season.teams.length > 0 && (
              <div className="mb-10 md:mb-14">
                <TeamFilter teams={season.teams} active={season.active} />
              </div>
            )}
            {season.matches.length > 0 ? (
              <MatchList matches={season.matches} />
            ) : (
              <p>V rozpisu zatím nejsou žádné zápasy.</p>
            )}
          </>
        )}
      </Container>
    </>
  )
}
