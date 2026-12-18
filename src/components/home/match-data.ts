/**
 * Server side of the match cards: `getHomeMatchData` mapped to the serialisable props in
 * `./types`, dates and times formatted in Prague time here.
 */

import 'server-only'

import type { HomeFixture, HomeResult, HomeTeam } from '@/components/home/types'
import { formatScorers } from '@/components/matches/match-row'
import { club, clubMapUrl, mapSearchUrl } from '@/config/club'
import { formatDate, formatShortDate, formatTime, formatWeekdayDate } from '@/lib/kickoff'
import { type MatchView, roundLabel } from '@/lib/match-view'
import { type HomeTeamMatches, getHomeMatchData } from '@/lib/matches'
import { pluralForm } from '@/lib/plural'

const audienceFormat = new Intl.NumberFormat('cs-CZ')

/** "1 divák", "3 diváci", "1 200 diváků" */
function audienceLabel(count: number): string {
  return `${audienceFormat.format(count)} ${pluralForm(count, ['divák', 'diváci', 'diváků'])}`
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
    weekdayDate: formatWeekdayDate(match.kickoff),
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
    round: roundLabel(match.round),
    competition: match.competition,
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

export type HomeMatchData = { teams: HomeTeam[]; renderedAt: number }

/**
 * Match cards of every team as plain props for the client (home page switcher, team pages), with
 * the render time as the countdown's first frame. Null when loading fails.
 */
export async function loadHomeMatches(): Promise<HomeMatchData | null> {
  try {
    const teams = (await getHomeMatchData()).map(toHomeTeam)
    // The countdown's first frame is rendered here; the client ticks from its own clock.
    return { teams, renderedAt: Date.now() }
  } catch (error) {
    console.error(error)
    return null
  }
}
