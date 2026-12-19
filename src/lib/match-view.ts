/**
 * Match rows from the FAČR sync mapped to what the UI shows. Pure functions, no I/O: the
 * queries live in `@/lib/matches` (server-only), the rules here are unit tested.
 */

import { competitionLabel, recordsScores } from '@/config/competitions'
import { showsPlayerNames, teamColor } from '@/config/teams'
import { kickoffInstant, toPlayingAt } from '@/lib/kickoff'
import { type PositionCode, positionCode } from '@/lib/roster-view'
import type { Tables } from '@/lib/supabase/types'

/** FAČR match state. Never infer it from final_score: future matches carry 0:0. */
export const MATCH_STATE = {
  scheduled: 2,
  played: 3,
} as const

/**
 * - `played`: state 3, a closed FAČR report.
 * - `scheduled`: state 2 with a kickoff less than `REPORT_GRACE_MS` ago, or in the future.
 * - `awaiting-report`: state 2 whose kickoff is longer ago than that. FAČR has no closed report
 *   yet, so the match is neither upcoming nor a result. Shows as "čeká na zápis".
 * - `unknown`: every other state, such as the one state 1 row in 2026/2027 (meaning not
 *   documented). Shows as "neuvedeno" and never counts as a result.
 */
export type MatchStatus = 'played' | 'scheduled' | 'awaiting-report' | 'unknown'

/** How long after kickoff a scheduled match still counts as scheduled. */
export const REPORT_GRACE_MS = 24 * 60 * 60 * 1000
export type Side = 'home' | 'away'
export type Score = { home: number; away: number }
export type MatchResult = 'win' | 'draw' | 'loss'

export type MatchTeam = {
  slug: string
  name: string
  /** CSS colour, decorative only (DESIGN.md). */
  color: string
}

export type MatchClub = {
  name: string
  /** FAČR logo URL, our own crest for our side, or null for the initials fallback. */
  logo: string | null
}

export type Scorer = { name: string; goals: number }

export type MatchView = {
  id: string
  team: MatchTeam
  /** Real kickoff instant (already converted from `playing_at`). */
  kickoff: Date
  home: MatchClub
  away: MatchClub
  /** Our team plays at home. */
  isHome: boolean
  status: MatchStatus
  /** Final score, only for played matches of competitions that record one. */
  score: Score | null
  /** Derived from goal events, only when they add up to the final score. */
  halftime: Score | null
  /** Penalty shoot-out, only when one took place. */
  penalties: Score | null
  /**
   * From our side, as the federation counts it: a draw decided by a penalty shoot-out is a win
   * or a loss (`onPenalties`), like the wins and losses in the table.
   */
  result: MatchResult | null
  /** The result came from a penalty shoot-out after a draw („V pen.", „P pen."). */
  onPenalties: boolean
  round: number | null
  /** Readable competition name (`@/config/competitions`). */
  competition: string
  pitch: string | null
  /** From the match report: only for played matches. */
  referee: string | null
  /** From the match report: only for played matches with a positive number. */
  audience: number | null
  /** Our goal scorers in order of their first goal. Empty for teams without public names. */
  scorers: Scorer[]
}

export type EventType = 'goal' | 'yellow_card' | 'red_card' | 'rotation'

export type MatchEventView = {
  key: string
  type: EventType
  side: Side | null
  /** "45", "90+3", or null when FAČR has no minute. */
  minute: string | null
  /** Scorer, booked player, or the player going off. Null when hidden or unknown. */
  player: string | null
  /** Rotation only: the player coming on. Null when hidden or unknown. */
  replacement: string | null
}

export type LineupPlayer = {
  id: string
  number: number | null
  /** Null when hidden (youth) or unknown. */
  name: string | null
  /** The pitch label. Null when hidden (youth) or unknown. */
  lastName: string | null
  /** Usual position from the club's player record, else FAČR's. Null when hidden or unknown. */
  position: PositionCode | null
  captain: boolean
}

export type Lineup = {
  side: Side
  starters: LineupPlayer[]
  substitutes: LineupPlayer[]
}

export type MatchDetail = MatchView & {
  /** False for youth teams: the UI shows "Hráč" instead of names. */
  showsNames: boolean
  events: MatchEventView[]
  lineups: Lineup[]
}

/** Our crest, used for our side instead of the FAČR copy. */
export const OUR_CREST = '/brand/logo.svg'

type MatchColumns = Pick<
  Tables<'matches'>,
  | 'id'
  | 'season'
  | 'playing_at'
  | 'home_team_facr_id'
  | 'home_team_name'
  | 'home_team_logo'
  | 'away_team_facr_id'
  | 'away_team_name'
  | 'away_team_logo'
  | 'facr_competition_id'
  | 'competition_name'
  | 'round'
  | 'state'
  | 'score_home'
  | 'score_away'
  | 'penalty_score_home'
  | 'penalty_score_away'
  | 'manual_override'
  | 'manual_score_home'
  | 'manual_score_away'
  | 'manual_penalty_score_home'
  | 'manual_penalty_score_away'
  | 'pitch_name'
  | 'referee_name'
  | 'audience_count'
>

export type EventRecord = Pick<
  Tables<'match_events'>,
  | 'event_key'
  | 'event_type'
  | 'team_side'
  | 'player_name'
  | 'opponent_name'
  | 'match_minute'
  | 'extra_minute'
>

export type MatchRecord = MatchColumns & {
  teams: { slug: string; name: string }
  match_events: EventRecord[]
}

export type LineupRecord = Pick<
  Tables<'match_players'>,
  'id' | 'team_side' | 'lineup_type' | 'number' | 'position' | 'captain'
> & {
  players: {
    first_name: string | null
    last_name: string | null
    position: string | null
  } | null
}

/** Status at `now` (ms) of a match with FAČR `state` and real `kickoff` instant. */
export function matchStatus(state: number | null, kickoff: Date, now: number): MatchStatus {
  if (state === MATCH_STATE.played) return 'played'
  if (state === MATCH_STATE.scheduled) {
    return now - kickoff.getTime() > REPORT_GRACE_MS ? 'awaiting-report' : 'scheduled'
  }
  return 'unknown'
}

/**
 * `playing_at` filter for matches awaiting their report at `now` (ms): a state 2 match whose
 * stored `playing_at` is before this value is `awaiting-report` in `matchStatus`.
 */
export function awaitingReportBefore(now: number): string {
  return toPlayingAt(new Date(now - REPORT_GRACE_MS))
}

/** Path of the match detail page: „/zapasy/<id>". */
export function matchHref(match: { id: string }): string {
  return `/zapasy/${encodeURIComponent(match.id)}`
}

/** Scheduled and not kicked off yet at `now`: the only matches that count as upcoming. */
export function isUpcoming(match: Pick<MatchView, 'status' | 'kickoff'>, now: number): boolean {
  return match.status === 'scheduled' && match.kickoff.getTime() >= now
}

/**
 * Matches that are no longer upcoming at `now`, newest first: played, awaiting the report, any
 * other state, or kicked off less than `REPORT_GRACE_MS` ago. `matches` come in kickoff order.
 */
export function pastMatches<T extends Pick<MatchView, 'status' | 'kickoff'>>(
  matches: readonly T[],
  now: number,
): T[] {
  return matches.filter((match) => !isUpcoming(match, now)).reverse()
}

function scorePair(home: number | null, away: number | null): Score | null {
  return home === null || away === null ? null : { home, away }
}

type ScoreColumns = Pick<
  MatchColumns,
  | 'score_home'
  | 'score_away'
  | 'penalty_score_home'
  | 'penalty_score_away'
  | 'manual_override'
  | 'manual_score_home'
  | 'manual_score_away'
  | 'manual_penalty_score_home'
  | 'manual_penalty_score_away'
>

/**
 * Score and shoot-out as stored: the manual columns when `manual_override` is set, FAČR's
 * otherwise. Does not look at the state; callers decide whether the match counts as played.
 * FAČR writes 0:0 penalties for matches without a shoot-out, so 0:0 becomes null.
 */
export function selectScores(row: ScoreColumns): { score: Score | null; penalties: Score | null } {
  const manual = row.manual_override === true
  const score = manual
    ? scorePair(row.manual_score_home, row.manual_score_away)
    : scorePair(row.score_home, row.score_away)
  const penalties = manual
    ? scorePair(row.manual_penalty_score_home, row.manual_penalty_score_away)
    : scorePair(row.penalty_score_home, row.penalty_score_away)

  return {
    score,
    penalties: penalties && penalties.home + penalties.away > 0 ? penalties : null,
  }
}

/** Our side: home when the home club's FAČR team id is ours for that season, else away. */
export function ourSide(
  row: Pick<MatchColumns, 'home_team_facr_id'>,
  ourFacrTeamId: number | null,
): Side {
  return ourFacrTeamId !== null && row.home_team_facr_id === ourFacrTeamId ? 'home' : 'away'
}

/** Win, draw or loss for `side`; null without a score. */
export function matchResult(score: Score | null, side: Side): MatchResult | null {
  if (!score) return null
  const ours = side === 'home' ? score.home : score.away
  const theirs = side === 'home' ? score.away : score.home
  if (ours > theirs) return 'win'
  if (ours < theirs) return 'loss'
  return 'draw'
}

/**
 * The result as the federation counts it (PLAN.md decision 1, Muži's table 6 / 0 / 7): a draw
 * with a decided shoot-out becomes a win or a loss on penalties. Penalties after a match that
 * was not drawn are a data error and change nothing.
 */
export function decidedResult(
  score: Score | null,
  penalties: Score | null,
  side: Side,
): { result: MatchResult | null; onPenalties: boolean } {
  const result = matchResult(score, side)
  const shootout = result === 'draw' ? matchResult(penalties, side) : null
  return shootout && shootout !== 'draw'
    ? { result: shootout, onPenalties: true }
    : { result, onPenalties: false }
}

function toSide(value: string | null): Side | null {
  return value === 'home' || value === 'away' ? value : null
}

/** "first_half" or "second_half": the first segment of FAČR's event key. */
function eventHalf(event: Pick<EventRecord, 'event_key'>): string {
  return event.event_key.split('|')[0]
}

const HALF_ORDER: Record<string, number> = { first_half: 0, second_half: 1 }

/** Sort key: half, minute, stoppage minute, then FAČR's sequence number within the half. */
function eventOrder(event: EventRecord): number[] {
  const [half, sequence] = event.event_key.split('|')
  return [
    HALF_ORDER[half] ?? 2,
    event.match_minute ?? Number.MAX_SAFE_INTEGER,
    event.extra_minute ?? 0,
    Number(sequence) || 0,
  ]
}

export function compareEvents(a: EventRecord, b: EventRecord): number {
  const left = eventOrder(a)
  const right = eventOrder(b)
  for (let index = 0; index < left.length; index++) {
    if (left[index] !== right[index]) return left[index] - right[index]
  }
  return 0
}

/**
 * Halftime score from goal events. FAČR does not store it in `matches`, so it is counted from
 * the events, and only trusted when every goal is there: the goal events must add up to the
 * final score and each must name its half.
 */
export function halftimeFromEvents(events: EventRecord[], score: Score | null): Score | null {
  if (!score) return null
  const goals = events.filter((event) => event.event_type === 'goal')
  const total = { home: 0, away: 0 }
  const firstHalf = { home: 0, away: 0 }

  for (const goal of goals) {
    const side = toSide(goal.team_side)
    const half = eventHalf(goal)
    if (!side || !(half in HALF_ORDER)) return null
    total[side]++
    if (half === 'first_half') firstHalf[side]++
  }

  return total.home === score.home && total.away === score.away ? firstHalf : null
}

/** Goal scorers of `side` in order of their first goal. */
export function scorersOf(events: EventRecord[], side: Side): Scorer[] {
  const scorers = new Map<string, number>()
  for (const event of [...events].sort(compareEvents)) {
    if (event.event_type !== 'goal' || event.team_side !== side || !event.player_name) continue
    scorers.set(event.player_name, (scorers.get(event.player_name) ?? 0) + 1)
  }
  return [...scorers].map(([name, goals]) => ({ name, goals }))
}

/**
 * Maps a match row. `ourFacrTeamId` is the team's FAČR id for the match's season
 * (`team_seasons.facr_team_id`; `teams.facr_team_id` is null for youth). `now` (ms) decides
 * whether a scheduled match is already awaiting its report.
 */
export function toMatchView(
  row: MatchRecord,
  ourFacrTeamId: number | null,
  now: number,
): MatchView {
  const side = ourSide(row, ourFacrTeamId)
  const kickoff = kickoffInstant(row.playing_at)
  const status = matchStatus(row.state, kickoff, now)
  const slug = row.teams.slug
  const stored = selectScores(row)
  const played = status === 'played' && recordsScores(slug)
  const score = played ? stored.score : null
  const penalties = score ? stored.penalties : null

  return {
    id: row.id,
    team: { slug, name: row.teams.name, color: teamColor(slug) },
    kickoff,
    home: { name: row.home_team_name, logo: side === 'home' ? OUR_CREST : row.home_team_logo },
    away: { name: row.away_team_name, logo: side === 'away' ? OUR_CREST : row.away_team_logo },
    isHome: side === 'home',
    status,
    score,
    halftime: halftimeFromEvents(row.match_events, score),
    penalties,
    ...decidedResult(score, penalties, side),
    round: row.round,
    competition: competitionLabel(slug, row.facr_competition_id, row.competition_name),
    pitch: row.pitch_name || null,
    // Report data: other states can carry a draft (a „čeká na zápis" match with 50 spectators).
    referee: status === 'played' ? row.referee_name || null : null,
    audience:
      status === 'played' && row.audience_count && row.audience_count > 0
        ? row.audience_count
        : null,
    scorers: showsPlayerNames(slug) && score ? scorersOf(row.match_events, side) : [],
  }
}

const EVENT_TYPES: ReadonlySet<string> = new Set<EventType>([
  'goal',
  'yellow_card',
  'red_card',
  'rotation',
])

/** FAČR writes minute 0 when the report has no minute (seen on přípravka drafts). */
function formatMinute(event: EventRecord): string | null {
  if (!event.match_minute || event.match_minute < 0) return null
  return event.extra_minute
    ? `${event.match_minute}+${event.extra_minute}`
    : `${event.match_minute}`
}

/** Events in match order. Names stay null unless `showNames`. */
export function toEventViews(events: EventRecord[], showNames: boolean): MatchEventView[] {
  return events
    .filter((event) => EVENT_TYPES.has(event.event_type))
    .sort(compareEvents)
    .map((event) => ({
      key: event.event_key,
      type: event.event_type as EventType,
      side: toSide(event.team_side),
      minute: formatMinute(event),
      player: showNames ? event.player_name : null,
      // FAČR rotation: player_name goes off, opponent_name comes on.
      replacement: showNames && event.event_type === 'rotation' ? event.opponent_name : null,
    }))
}

/**
 * The score after each goal of `events` (already in match order), keyed by event key. Only when
 * every goal names its side and the goals add up to the final `score`: with one goal missing,
 * every later score would be wrong, so then the map stays empty.
 */
export function runningScores(
  events: readonly Pick<MatchEventView, 'key' | 'type' | 'side'>[],
  score: Score | null,
): Map<string, Score> {
  const scores = new Map<string, Score>()
  if (!score) return scores
  const current = { home: 0, away: 0 }
  for (const event of events) {
    if (event.type !== 'goal') continue
    if (!event.side) return new Map()
    current[event.side]++
    scores.set(event.key, { ...current })
  }
  return current.home === score.home && current.away === score.away ? scores : new Map()
}

/** One scorer of a side: the name (null when unknown) and the minutes of the goals. */
export type GoalLine = { player: string | null; minutes: (string | null)[] }

/**
 * Goals of `side` grouped by scorer in order of the first goal, minutes in match order. Goals
 * without a name stay one line each, so two unknown scorers never look like one.
 */
export function goalLines(
  events: readonly Pick<MatchEventView, 'key' | 'type' | 'side' | 'minute' | 'player'>[],
  side: Side,
): GoalLine[] {
  const lines = new Map<string, GoalLine>()
  for (const event of events) {
    if (event.type !== 'goal' || event.side !== side) continue
    const key = event.player ?? `#${event.key}`
    const line = lines.get(key) ?? { player: event.player, minutes: [] }
    line.minutes.push(event.minute)
    lines.set(key, line)
  }
  return [...lines.values()]
}

function playerName(record: LineupRecord): string | null {
  const name = [record.players?.first_name, record.players?.last_name].filter(Boolean).join(' ')
  return name || null
}

/**
 * The position the club gave the player (Daniel's admin on `main`), else FAČR's: the report only
 * marks goalkeepers ("goalkeeper"). It is the player's usual position, not one from the match.
 */
function lineupPosition(record: LineupRecord): PositionCode | null {
  return positionCode(record.players?.position ?? null) ?? positionCode(record.position)
}

function byNumber(a: LineupPlayer, b: LineupPlayer): number {
  return (a.number ?? Number.MAX_SAFE_INTEGER) - (b.number ?? Number.MAX_SAFE_INTEGER)
}

/**
 * Lineups per side, home first. FAČR `lineup_type` is "starter" or "substitute"; the sync only
 * stores our side. Names and positions stay null unless `showNames`.
 */
export function toLineups(records: LineupRecord[], showNames: boolean): Lineup[] {
  const lineups: Lineup[] = []
  for (const side of ['home', 'away'] as const) {
    const players = records.filter((record) => record.team_side === side)
    const view = (record: LineupRecord): LineupPlayer => ({
      id: record.id,
      number: record.number,
      name: showNames ? playerName(record) : null,
      lastName: showNames ? record.players?.last_name?.trim() || null : null,
      position: showNames ? lineupPosition(record) : null,
      captain: record.captain === true,
    })
    const starters = players.filter((p) => p.lineup_type === 'starter').map(view)
    const substitutes = players.filter((p) => p.lineup_type === 'substitute').map(view)
    if (starters.length || substitutes.length) {
      lineups.push({
        side,
        starters: starters.sort(byNumber),
        substitutes: substitutes.sort(byNumber),
      })
    }
  }
  return lineups
}

export type DetailRecord = MatchRecord & { match_players: LineupRecord[] }

/**
 * Match with events and lineups. Only a closed FAČR report counts: state 1 and scheduled rows
 * can carry draft events and lineups (the 2026/2027 state 1 row has ten goals at minute 0 and a
 * 0:0 score), so they show neither. Competitions without scores show no events either, since
 * their goals would give away the result.
 */
export function toMatchDetail(
  row: DetailRecord,
  ourFacrTeamId: number | null,
  now: number,
): MatchDetail {
  const view = toMatchView(row, ourFacrTeamId, now)
  const showsNames = showsPlayerNames(view.team.slug)
  const closed = view.status === 'played'

  return {
    ...view,
    showsNames,
    events:
      closed && recordsScores(view.team.slug) ? toEventViews(row.match_events, showsNames) : [],
    lineups: closed ? toLineups(row.match_players, showsNames) : [],
  }
}

/** "9. kolo" with a no-break space, so the number never ends a line. */
export function roundLabel(round: number | null): string | null {
  return round ? `${round}. kolo` : null
}

/** The club we play against. */
export function opponentOf(match: Pick<MatchView, 'isHome' | 'home' | 'away'>): MatchClub {
  return match.isHome ? match.away : match.home
}
