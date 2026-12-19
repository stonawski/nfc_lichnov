import { club, clubAddressLine, clubMapUrl, mapSearchUrl } from '@/config/club'
import type {
  MatchClub,
  MatchResult,
  MatchStatus,
  MatchView,
  Score,
  Scorer,
} from '@/lib/match-view'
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

/**
 * The outcome in words for screen readers and link labels: „výhra", „prohra na penalty" (a draw
 * decided by a shoot-out counts as a win or a loss, `MatchView.onPenalties`).
 */
export function resultWords(result: MatchResult, onPenalties: boolean): string {
  return onPenalties ? `${RESULT_LABEL[result]} na penalty` : RESULT_LABEL[result]
}

/** The shoot-out under a score: „pen. 4:3". */
export function penaltiesText(penalties: Score): string {
  return `pen. ${penalties.home}:${penalties.away}`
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

type VenueFields = Pick<MatchView, 'pitch' | 'isHome' | 'home'>

/** A home match on our own pitch (FAČR labels it with the village, „Lichnov"). */
export function isClubGround(match: Pick<MatchView, 'pitch' | 'isHome'>): boolean {
  return match.isHome && match.pitch === club.address.city
}

/**
 * Where the match is played, for people: our pitch with its full address (a second Lichnov lies
 * near Bruntál), any other pitch by its FAČR label. Null when FAČR has no pitch.
 */
export function venueLine(match: Pick<MatchView, 'pitch' | 'isHome'>): string | null {
  if (isClubGround(match)) return `Hřiště ${club.shortName}, ${clubAddressLine}`
  return match.pitch
}

/** FAČR adds the surface to some labels („Děrné - tráva"); a map search does better without it. */
const SURFACE_SUFFIX = /\s+-\s+(?:přírodní tráva|umělá tráva|tráva|UMT|UT)$/i

/**
 * Mapy.cz query of a pitch that is not ours. A bare FAČR label is often ambiguous („Suchdol",
 * „Kunčice", „V.Albrechtice"), so an away pitch is searched together with the host club, whose
 * name usually spells the place out („TJ Lokomotiva Suchdol n/O, Suchdol"). A home match on
 * another pitch keeps the label alone: our own name says nothing about that place.
 */
export function pitchMapQuery(match: VenueFields): string | null {
  if (!match.pitch) return null
  const place = match.pitch.replace(SURFACE_SUFFIX, '') || match.pitch
  return match.isHome ? place : `${match.home.name}, ${place}`
}

/** Our own pitch gets the exact pin; every other pitch is a Mapy.cz search (`pitchMapQuery`). */
export function pitchMapUrl(match: VenueFields): string | null {
  if (isClubGround(match)) return clubMapUrl
  const query = pitchMapQuery(match)
  return query === null ? null : mapSearchUrl(query)
}
