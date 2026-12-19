/** Pure helpers for the club archive on /klub/statistiky: „Minuty pravdy" and player records. */

import { showsPlayerNames } from '@/config/teams'

/** One season of the men's team (`club_seasons`). */
export type ClubSeason = {
  ordinal: number
  /** "1994/95" */
  season: string
  matches: number
  /** Wins, draws and losses joined by en dashes, see `isPenaltyRecord`. */
  record: string
  /** Goals for and against, "73:20". */
  score: string
  points: number
  competition: string
  /** Final position, null when unknown (0 in the table). */
  position: number | null
  /** The season was not played to the end. */
  incomplete: boolean
  outcome: 'promotion' | 'relegation' | null
  /** Competition of the next season after a promotion or relegation. */
  nextCompetition: string | null
}

export const SEASON_OUTCOME_LABELS: Record<NonNullable<ClubSeason['outcome']>, string> = {
  promotion: 'Postup',
  relegation: 'Sestup',
}

/**
 * True for a record with four numbers ("10–2–1–13", seasons from 2018/19): wins, wins on
 * penalties, losses on penalties and losses. The points of every such season in `club_seasons`
 * add up as 3, 2, 1 and 0 per match. Older records have three: wins, draws and losses.
 */
export function isPenaltyRecord(record: string): boolean {
  return record.split(/\s*[–-]\s*/).length === 4
}

/** One player of the club's all-time records (`club_player_stats`). */
export type PlayerStat = {
  id: number
  name: string
  goals: number
  matches: number
  /** On a current roster of the club (`club_player_stats.active`, kept up to date by the admin). */
  active: boolean
}

export type PlayerStatSort = 'goals' | 'matches'

export type RankedPlayerStat = PlayerStat & { rank: number }

/**
 * Players by `sort` (most first), then by the other count, then by name. Players level on
 * `sort` share a rank: 1, 2, 2, 4. The goals view is a list of scorers, so players without a
 * goal are left out of it; the matches view keeps everyone.
 */
export function rankPlayerStats(players: PlayerStat[], sort: PlayerStatSort): RankedPlayerStat[] {
  const other: PlayerStatSort = sort === 'goals' ? 'matches' : 'goals'
  const listed = sort === 'goals' ? players.filter((player) => player.goals > 0) : players
  const sorted = [...listed].sort(
    (a, b) => b[sort] - a[sort] || b[other] - a[other] || a.name.localeCompare(b.name, 'cs'),
  )

  let rank = 0
  return sorted.map((player, index) => {
    if (index === 0 || player[sort] !== sorted[index - 1][sort]) rank = index + 1
    return { ...player, rank }
  })
}

/** Lower case without diacritics, so „kasparek" finds „Kašpárek". */
export function searchKey(value: string): string {
  return value
    .toLocaleLowerCase('cs')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export type PlayerStatFilter = {
  /** Part of the name, any case, with or without diacritics. Blank shows everyone. */
  query: string
  /** Only players on a current roster. */
  activeOnly: boolean
}

/**
 * The ranked rows that match the search and the „Jen aktivní" toggle. Rows keep their rank in
 * the whole ranking, so a found player keeps the place in the whole list. Every word of the
 * query has to be in the name, in any order („michna jiri" finds „Michna Jiří").
 */
export function filterPlayerStats<Row extends PlayerStat>(
  rows: Row[],
  { query, activeOnly }: PlayerStatFilter,
): Row[] {
  const words = searchKey(query).split(' ').filter(Boolean)
  return rows.filter((row) => {
    if (activeOnly && !row.active) return false
    const name = searchKey(row.name)
    return words.every((word) => name.includes(word))
  })
}

/** The leader of one record, null when nobody has more than 0. */
export type ClubRecord = { name: string; value: number; other: number } | null

export type ClubRecords = {
  /** Most matches; `other` is his goals. */
  matches: ClubRecord
  /** Most goals; `other` is his matches. */
  goals: ClubRecord
  /** Seasons in „Minuty pravdy", with the oldest and the newest, or null without seasons. */
  seasons: { count: number; first: string; last: string } | null
}

/** The three record cards of /klub/statistiky (most matches, top scorer, seasons). */
export function clubRecords(players: PlayerStat[], seasons: ClubSeason[]): ClubRecords {
  const leader = (sort: PlayerStatSort): ClubRecord => {
    const first = rankPlayerStats(players, sort).at(0)
    if (!first || first[sort] === 0) return null
    const other: PlayerStatSort = sort === 'goals' ? 'matches' : 'goals'
    return { name: first.name, value: first[sort], other: first[other] }
  }

  const byOrdinal = [...seasons].sort((a, b) => a.ordinal - b.ordinal)
  const first = byOrdinal.at(0)
  const last = byOrdinal.at(-1)

  return {
    matches: leader('matches'),
    goals: leader('goals'),
    seasons:
      first && last ? { count: seasons.length, first: first.season, last: last.season } : null,
  }
}

/** A season after which the men's team changed competition. */
export type SeasonTurn = ClubSeason & { outcome: NonNullable<ClubSeason['outcome']> }

/**
 * Promotions and relegations of the men's team („Postupy a sestupy"), oldest first, with their
 * counts.
 */
export function seasonTurns(seasons: ClubSeason[]): {
  turns: SeasonTurn[]
  promotions: number
  relegations: number
} {
  const turns = seasons
    .filter((season): season is SeasonTurn => season.outcome !== null)
    .sort((a, b) => a.ordinal - b.ordinal)
  const promotions = turns.filter((turn) => turn.outcome === 'promotion').length
  return { turns, promotions, relegations: turns.length - promotions }
}

/** Name shown instead of a youth player's name. */
export const ANONYMOUS_PLAYER = 'Hráč'

/** A FAČR player id and the team (`teams.slug`) of one `players` row with it. */
export type PlayerTeamLink = { facrPlayerId: number; teamSlug: string }

/**
 * Hides the names of youth players (CLAUDE.md, Privacy). A record row linked to a FAČR player
 * who is on a youth team and on no team that shows names becomes „Hráč". Rows without a FAČR
 * id are the club's historical men's records and keep their names.
 */
export function hideYouthNames<Row extends { name: string; facrPlayerId: number | null }>(
  rows: Row[],
  links: PlayerTeamLink[],
): Row[] {
  const named = new Set<number>()
  const youth = new Set<number>()
  for (const link of links) {
    if (showsPlayerNames(link.teamSlug)) named.add(link.facrPlayerId)
    else youth.add(link.facrPlayerId)
  }

  return rows.map((row) =>
    row.facrPlayerId !== null && youth.has(row.facrPlayerId) && !named.has(row.facrPlayerId)
      ? { ...row, name: ANONYMOUS_PLAYER }
      : row,
  )
}
