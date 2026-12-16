import { Container } from '@/components/container'
import { MatchSwitcher } from '@/components/home/match-switcher'
import type { HomeFixture, HomeResult, HomeTeam } from '@/components/home/types'
import { formatScorers } from '@/components/matches/match-row'
import { club, clubMapUrl, mapSearchUrl } from '@/config/club'
import { formatDate, formatShortDate, formatTime } from '@/lib/kickoff'
import { type MatchView, roundLabel } from '@/lib/match-view'
import { type HomeTeamMatches, getHomeMatchData } from '@/lib/matches'

/** Selected when the page loads. */
const DEFAULT_TEAM = 'muzi'

const audienceFormat = new Intl.NumberFormat('cs-CZ')

/** "1 divák", "3 diváci", "120 diváků" */
function audienceLabel(count: number): string {
  const noun = count === 1 ? 'divák' : count >= 2 && count <= 4 ? 'diváci' : 'diváků'
  return `${audienceFormat.format(count)} ${noun}`
}

/** Our own grounds get the exact pin; every other pitch is a Mapy.cz search by its FAČR name. */
function pitchMapUrl(match: MatchView): string | null {
  if (!match.pitch) return null
  if (match.isHome && match.pitch === club.address.city) return clubMapUrl
  return mapSearchUrl(match.pitch)
}

function toFixture(match: MatchView): HomeFixture {
  return {
    id: match.id,
    kickoff: match.kickoff.toISOString(),
    date: formatDate(match.kickoff),
    shortDate: formatShortDate(match.kickoff),
    time: formatTime(match.kickoff),
    isHome: match.isHome,
    home: match.home,
    away: match.away,
    round: roundLabel(match.round),
    competition: match.competition,
    pitch: match.pitch,
    mapUrl: pitchMapUrl(match),
  }
}

/** Null for a match without a score (getHomeMatchData only returns ones with a score). */
function toResult(match: MatchView): HomeResult | null {
  if (!match.score) return null
  const venue = [match.pitch, match.audience && audienceLabel(match.audience)].filter(Boolean)
  return {
    id: match.id,
    date: formatDate(match.kickoff),
    isHome: match.isHome,
    home: match.home,
    away: match.away,
    score: match.score,
    penalties: match.penalties,
    result: match.result,
    scorers: match.scorers.length > 0 ? `Góly: ${formatScorers(match.scorers)}` : null,
    venue: venue.length > 0 ? venue.join(' · ') : null,
  }
}

function toHomeTeam({ team, fixtures, results }: HomeTeamMatches): HomeTeam {
  return {
    ...team,
    fixtures: fixtures.map(toFixture),
    results: results.map(toResult).filter((result) => result !== null),
  }
}

type HomeMatchData = { teams: HomeTeam[]; renderedAt: number }

async function loadHomeMatches(): Promise<HomeMatchData | null> {
  try {
    const teams = (await getHomeMatchData()).map(toHomeTeam)
    // The countdown's first frame is rendered here; the client ticks from its own clock.
    return { teams, renderedAt: Date.now() }
  } catch (error) {
    console.error(error)
    return null
  }
}

/**
 * Team switcher with the „Následující zápas" and „Odehrané zápasy" cards. Every team's data is
 * loaded here and passed to the client switcher, so switching teams makes no request.
 */
export async function HomeMatches() {
  const data = await loadHomeMatches()

  return (
    <section aria-labelledby="zapasy-nadpis" className="bg-paper pt-12 pb-16 md:pb-24">
      <Container>
        <h2 id="zapasy-nadpis" className="sr-only">
          Zápasy
        </h2>
        {!data ? (
          <p>Zápasy se teď nepodařilo načíst.</p>
        ) : data.teams.length === 0 ? (
          <p>V rozpisu zatím nejsou žádné zápasy.</p>
        ) : (
          <MatchSwitcher
            teams={data.teams}
            initialSlug={
              data.teams.find((team) => team.slug === DEFAULT_TEAM)?.slug ?? data.teams[0].slug
            }
            renderedAt={data.renderedAt}
          />
        )}
      </Container>
    </section>
  )
}
