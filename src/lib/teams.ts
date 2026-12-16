import 'server-only'

import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import type { NavTeam } from '@/config/navigation'
import { createClient } from '@/lib/supabase/server'

const loadNavTeams = unstable_cache(
  async (): Promise<NavTeam[]> => {
    const { data, error } = await createClient()
      .from('teams')
      .select('name, slug')
      .eq('active', true)
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })

    if (error) throw new Error(`Loading teams for the navigation failed: ${error.message}`)
    return data
  },
  ['nav-teams'],
  { revalidate: 3600, tags: ['teams'] },
)

/**
 * Active teams for the header dropdown, cached for an hour. Failures are not cached: the
 * header then renders without the dropdown and the next render tries again.
 */
export async function getNavTeams(): Promise<NavTeam[]> {
  try {
    return await loadNavTeams()
  } catch (error) {
    console.error(error)
    return []
  }
}

/** Team by `teams.slug` (active or not), or null. */
export const getTeamBySlug = cache(async (slug: string) => {
  const { data, error } = await createClient()
    .from('teams')
    .select('id, name, slug, hero_image_url, active')
    .eq('slug', slug)
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Loading team "${slug}" failed: ${error.message}`)
  return data
})

export type HomeTeamTile = { slug: string; name: string; heroImage: string | null }

const loadHomeTeams = unstable_cache(
  async (): Promise<HomeTeamTile[]> => {
    const { data, error } = await createClient()
      .from('teams')
      .select('slug, name, hero_image_url')
      .eq('active', true)
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })

    if (error) throw new Error(`Loading teams for the home page failed: ${error.message}`)
    return data.map((team) => ({
      slug: team.slug,
      name: team.name,
      heroImage: team.hero_image_url || null,
    }))
  },
  ['home-teams'],
  { revalidate: 3600, tags: ['teams'] },
)

/** Active teams for the home page tiles, by `teams.sort_order`, cached for an hour. */
export async function getHomeTeams(): Promise<HomeTeamTile[]> {
  return loadHomeTeams()
}
