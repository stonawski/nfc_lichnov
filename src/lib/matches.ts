import 'server-only'

import { cache } from 'react'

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

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Match by `matches.id`, or null. Ids that are not UUIDs never reach the database. */
export const getMatch = cache(async (id: string) => {
  if (!UUID.test(id)) return null

  const { data, error } = await createClient()
    .from('matches')
    .select('id, home_team_name, away_team_name, playing_at, competition_name')
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(`Loading match "${id}" failed: ${error.message}`)
  return data
})
