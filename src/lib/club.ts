import 'server-only'

import { unstable_cache } from 'next/cache'

import {
  type ClubSeason,
  hideYouthNames,
  type PlayerStat,
  type PlayerTeamLink,
} from '@/lib/club-view'
import { fetchAllRows } from '@/lib/fetch-all'
import { createClient } from '@/lib/supabase/server'
import { getHomeTeams } from '@/lib/teams'

/** The admin edits the archive rarely: an hour is fresh enough. */
const REVALIDATE = 3600

const SEASON_COLUMNS =
  'ordinal, season, matches, record, score, points, competition, position, incomplete, outcome, next_competition'

const loadSeasons = unstable_cache(
  async () => {
    const { data, error } = await createClient()
      .from('club_seasons')
      .select(SEASON_COLUMNS)
      .order('ordinal', { ascending: false })

    if (error) throw new Error(`Loading club seasons failed: ${error.message}`)
    return data
  },
  ['club-seasons'],
  { revalidate: REVALIDATE, tags: ['club-stats'] },
)

/** Every season of the men's team („Minuty pravdy"), newest first. */
export async function getClubSeasons(): Promise<ClubSeason[]> {
  return (await loadSeasons()).map((row) => ({
    ordinal: row.ordinal,
    season: row.season,
    matches: row.matches,
    record: row.record,
    score: row.score,
    points: row.points,
    competition: row.competition,
    position: row.position > 0 ? row.position : null,
    incomplete: row.incomplete,
    outcome: row.outcome,
    nextCompetition: row.next_competition,
  }))
}

const loadPlayerStats = unstable_cache(
  async () => {
    const supabase = createClient()
    // Every page of both tables (PostgREST stops at 1000 rows). Rows the admin still has to
    // check (new FAČR players, 0 goals and 0 matches) stay hidden. The current squads are read
    // whole instead of sending every FAČR id in the URL.
    const [rows, players] = await Promise.all([
      fetchAllRows('Loading club player stats', (from, to) =>
        supabase
          .from('club_player_stats')
          .select('id, name, goals, matches, active, facr_player_id')
          .eq('needs_review', false)
          .order('id', { ascending: true })
          .range(from, to),
      ),
      fetchAllRows('Loading player teams', (from, to) =>
        supabase
          .from('players')
          .select('facr_player_id, teams!inner(slug)')
          .not('facr_player_id', 'is', null)
          .order('facr_player_id', { ascending: true })
          .range(from, to),
      ),
    ])

    const statIds = new Set(rows.map((row) => row.facr_player_id))
    const links: PlayerTeamLink[] = players.flatMap((player) =>
      player.facr_player_id === null || !statIds.has(player.facr_player_id)
        ? []
        : [{ facrPlayerId: player.facr_player_id, teamSlug: player.teams.slug }],
    )

    // Names are hidden here, in the data layer, so no youth name reaches the page.
    return hideYouthNames(
      rows.map((row) => ({
        id: row.id,
        name: row.name,
        goals: row.goals,
        matches: row.matches,
        active: row.active,
        facrPlayerId: row.facr_player_id,
      })),
      links,
    ).map(({ id, name, goals, matches, active }): PlayerStat => ({
      id,
      name,
      goals,
      matches,
      active,
    }))
  },
  ['club-player-stats-v2'],
  { revalidate: REVALIDATE, tags: ['club-stats', 'players'] },
)

/** All-time goals and matches of the club's players, youth names hidden. */
export async function getClubPlayerStats(): Promise<PlayerStat[]> {
  return loadPlayerStats()
}

const loadActivePlayerCount = unstable_cache(
  async () => {
    const { count, error } = await createClient()
      .from('players')
      .select('id', { count: 'exact', head: true })
      .eq('active', true)

    if (error) throw new Error(`Counting players failed: ${error.message}`)
    return count
  },
  ['club-player-count'],
  { revalidate: REVALIDATE, tags: ['players'] },
)

const loadSeasonCount = unstable_cache(
  async () => {
    const { count, error } = await createClient()
      .from('club_seasons')
      .select('ordinal', { count: 'exact', head: true })

    if (error) throw new Error(`Counting club seasons failed: ${error.message}`)
    return count
  },
  ['club-season-count'],
  { revalidate: REVALIDATE, tags: ['club-stats'] },
)

export type ClubCounts = {
  /** Active teams. */
  teams: number | null
  /** Active players of all teams. */
  players: number | null
  /** Seasons in „Minuty pravdy". */
  seasons: number | null
}

/** The numbers of the /klub facts row. A count that fails to load is null and is left out. */
export async function getClubCounts(): Promise<ClubCounts> {
  const [teams, players, seasons] = await Promise.allSettled([
    getHomeTeams().then((list) => list.length),
    loadActivePlayerCount(),
    loadSeasonCount(),
  ])

  const value = (result: PromiseSettledResult<number | null>) => {
    if (result.status === 'fulfilled') return result.value
    console.error(result.reason)
    return null
  }

  return { teams: value(teams), players: value(players), seasons: value(seasons) }
}
