import 'server-only'

import { toPlayingAt } from '@/lib/kickoff'
import { createClient } from '@/lib/supabase/server'

/** FAČR match state. Never infer it from final_score: future matches carry 0:0. */
export const MATCH_STATE = {
  scheduled: 2,
  played: 3,
} as const

/** Next scheduled match of a team (by `teams.slug`), or null when none is in the fixture list. */
export async function getNextMatch(teamSlug: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('matches')
    .select('id, playing_at, home_team_name, away_team_name, teams!inner(slug)')
    .eq('teams.slug', teamSlug)
    .eq('state', MATCH_STATE.scheduled)
    .gte('playing_at', toPlayingAt(new Date()))
    .order('playing_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (error) {
    throw new Error(`Loading the next match for "${teamSlug}" failed: ${error.message}`)
  }

  return data
}
