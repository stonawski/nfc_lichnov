import 'server-only'

import { unstable_cache } from 'next/cache'

import { showsPlayerNames } from '@/config/teams'
import {
  type PlayerView,
  rosterByAppearances,
  type StaffView,
  toStaffView,
} from '@/lib/roster-view'
import { createClient } from '@/lib/supabase/server'

/** Explicit columns only: never the birth date or the raw FAČR payload (CLAUDE.md). */
const PLAYER_COLUMNS =
  'id, first_name, last_name, number, position, photo_url, facr_photo_url, matches_count, goals_count, yellow_cards, red_cards, teams!inner(slug)'
const STAFF_COLUMNS = 'id, name, role, photo_url, teams!inner(slug)'

const loadPlayers = unstable_cache(
  async (teamSlug: string) => {
    const { data, error } = await createClient()
      .from('players')
      .select(PLAYER_COLUMNS)
      .eq('teams.slug', teamSlug)
      .eq('active', true)
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('last_name', { ascending: true })

    if (error) throw new Error(`Loading players of "${teamSlug}" failed: ${error.message}`)
    return data
  },
  // v2: rows carry red_cards since the season statistics.
  ['team-players-v2'],
  { revalidate: 300, tags: ['players'] },
)

/**
 * Active players, most matches first. Null for teams whose names stay private (youth, see
 * `showsPlayerNames`): their players are never queried, so no name can leak into the page.
 */
export async function getRoster(teamSlug: string): Promise<PlayerView[] | null> {
  if (!showsPlayerNames(teamSlug)) return null
  return rosterByAppearances(await loadPlayers(teamSlug))
}

const loadStaff = unstable_cache(
  async (teamSlug: string) => {
    const { data, error } = await createClient()
      .from('staff')
      .select(STAFF_COLUMNS)
      .eq('teams.slug', teamSlug)
      .eq('active', true)
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })

    if (error) throw new Error(`Loading staff of "${teamSlug}" failed: ${error.message}`)
    return data
  },
  ['team-staff'],
  { revalidate: 300, tags: ['staff'] },
)

/** Active coaches and team managers. They are adults, so their names are public. */
export async function getStaff(teamSlug: string): Promise<StaffView[]> {
  return (await loadStaff(teamSlug)).map(toStaffView)
}
