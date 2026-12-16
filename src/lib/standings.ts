import 'server-only'

import { unstable_cache } from 'next/cache'

import { getCurrentTeamSeason } from '@/lib/matches'
import { createClient } from '@/lib/supabase/server'

const STANDING_COLUMNS =
  'facr_team_id, team_name, club_logo, rank, points, matches_count, wins_count, draws_count, losses_count, goals_for, goals_against, last_synced_at'

const loadStandings = unstable_cache(
  async (teamId: string, season: string, facrCompetitionId: number) => {
    const { data, error } = await createClient()
      .from('standings')
      .select(STANDING_COLUMNS)
      .eq('team_id', teamId)
      .eq('season', season)
      .eq('facr_competition_id', facrCompetitionId)
      .order('rank', { ascending: true, nullsFirst: false })

    if (error) throw new Error(`Loading standings failed: ${error.message}`)
    return data
  },
  ['standings'],
  { revalidate: 300, tags: ['standings'] },
)

export type StandingRow = {
  facrTeamId: number
  rank: number | null
  club: string
  logo: string | null
  played: number | null
  wins: number | null
  draws: number | null
  losses: number | null
  goalsFor: number | null
  goalsAgainst: number | null
  points: number | null
  /** Our club's row. */
  ours: boolean
}

export type Standings = {
  /** FAČR competition of the table (`team_seasons.facr_competition_id`). */
  facrCompetitionId: number
  rows: StandingRow[]
  /** Latest `last_synced_at` of the table, ISO 8601. */
  updatedAt: string | null
}

/**
 * Table of the team's competition in the current season (FAČR sync), by rank. Null when the
 * team has no competition this season or FAČR has no table for it (přípravky).
 */
export async function getStandings(teamSlug: string): Promise<Standings | null> {
  const teamSeason = await getCurrentTeamSeason(teamSlug)
  if (!teamSeason) return null

  const rows = await loadStandings(
    teamSeason.teamId,
    teamSeason.season,
    teamSeason.facrCompetitionId,
  )
  if (rows.length === 0) return null

  return {
    facrCompetitionId: teamSeason.facrCompetitionId,
    rows: rows.map((row) => ({
      facrTeamId: row.facr_team_id,
      rank: row.rank,
      club: row.team_name,
      logo: row.club_logo,
      played: row.matches_count,
      wins: row.wins_count,
      draws: row.draws_count,
      losses: row.losses_count,
      goalsFor: row.goals_for,
      goalsAgainst: row.goals_against,
      points: row.points,
      ours: row.facr_team_id === teamSeason.facrTeamId,
    })),
    updatedAt:
      rows
        .map((row) => row.last_synced_at)
        .filter((value): value is string => Boolean(value))
        .sort()
        .at(-1) ?? null,
  }
}
