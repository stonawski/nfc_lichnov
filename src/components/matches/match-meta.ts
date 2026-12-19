import { isClubGround, matchLabel, venueLabel } from '@/components/matches/match-text'
import { club, clubAddressLine } from '@/config/club'
import { isAdultTeam } from '@/config/teams'
import { formatDateTime } from '@/lib/kickoff'
import { type MatchView, roundLabel } from '@/lib/match-view'

/*
 * Page metadata of a match detail (/zapasy/[id]). Kept apart from `match-text` so client
 * components that share its labels do not bundle the date formatting and round helpers.
 */

/**
 * Page title of a match. The men are the club's default; every other team leads with its name,
 * so a youth match is not taken for the men's one: „Dorost: NFC Lichnov vs TJ Kunín".
 */
export function matchTitle(match: Pick<MatchView, 'team' | 'home' | 'away'>): string {
  const label = matchLabel(match)
  return isAdultTeam(match.team.slug) ? label : `${match.team.name}: ${label}`
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase('cs') + text.slice(1)
}

/**
 * Meta description of a match: team, competition and round, then kickoff and venue. „Dorost,
 * Okresní přebor dorostu, 12. kolo. Neděle 21. března 2027 v 10:00, doma na hřišti NFC Lichnov,
 * Lichnov 286, 742 75 Lichnov."
 */
export function matchDescription(
  match: Pick<MatchView, 'team' | 'competition' | 'round' | 'kickoff' | 'pitch' | 'isHome'>,
): string {
  const context = [match.team.name, match.competition, roundLabel(match.round)].filter(Boolean)
  const where = venueLabel(match)
  const venue = isClubGround(match)
    ? `${where} na hřišti ${club.shortName}, ${clubAddressLine}`
    : match.pitch
      ? `${where} na hřišti ${match.pitch}`
      : where
  return `${context.join(', ')}. ${capitalize(formatDateTime(match.kickoff))}, ${venue}.`
}
