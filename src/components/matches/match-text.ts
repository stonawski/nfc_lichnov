import { club, clubMapUrl, mapSearchUrl } from '@/config/club'
import type { MatchClub, MatchResult, MatchStatus, MatchView, Scorer } from '@/lib/match-view'
import { pluralForm } from '@/lib/plural'

/*
 * Words and links the match components share: result and status labels, scorers, venue and the
 * map link of the pitch. Plain functions, safe on the server and in client components.
 */

/** The outcome chip after the score (`ResultChip`) and link labels: „2:1, výhra". */
export const RESULT_LABEL: Record<MatchResult, string> = {
  win: 'výhra',
  draw: 'remíza',
  loss: 'prohra',
}

/** Shown instead of a score or kickoff time (DESIGN.md v2, 7, Stavy zápasu). */
export const STATUS_LABEL: Record<Exclude<MatchStatus, 'scheduled'>, string> = {
  played: 'odehráno',
  'awaiting-report': 'čeká na zápis',
  unknown: 'neuvedeno',
}

/** "Petr Novák 2, Jan Svoboda" */
export function formatScorers(scorers: Scorer[]): string {
  return scorers.map(({ name, goals }) => (goals > 1 ? `${name} ${goals}` : name)).join(', ')
}

export function venueLabel(match: Pick<MatchView, 'isHome'>): string {
  return match.isHome ? 'doma' : 'venku'
}

/** "TJ Sokol Sedlnice vs NFC Lichnov" */
export function matchLabel(match: { home: MatchClub; away: MatchClub }): string {
  return `${match.home.name} vs ${match.away.name}`
}

const audienceFormat = new Intl.NumberFormat('cs-CZ')

/** "1 divák", "3 diváci", "1 200 diváků" */
export function audienceLabel(count: number): string {
  return `${audienceFormat.format(count)} ${pluralForm(count, ['divák', 'diváci', 'diváků'])}`
}

/** Our own grounds get the exact pin; every other pitch is a Mapy.cz search by its FAČR name. */
export function pitchMapUrl(match: Pick<MatchView, 'pitch' | 'isHome'>): string | null {
  if (!match.pitch) return null
  if (match.isHome && match.pitch === club.address.city) return clubMapUrl
  return mapSearchUrl(match.pitch)
}
