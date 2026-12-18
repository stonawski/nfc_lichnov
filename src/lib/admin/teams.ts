import 'server-only'

import type { AuthClient } from '@/lib/admin/guard'

export type TeamOption = { id: string; slug: string; name: string; active: boolean }

/**
 * Teams for the editors' team selects, by `teams.sort_order`: the active ones, plus the
 * current choice when that team is no longer active, so the select can still show it.
 */
export async function getTeamOptions(
  supabase: AuthClient,
  currentTeamId: string,
): Promise<TeamOption[]> {
  const { data, error } = await supabase
    .from('teams')
    .select('id, slug, name, active, sort_order')
    .order('sort_order', { ascending: true, nullsFirst: false })
    .order('name', { ascending: true })

  if (error) throw new Error(`Loading teams for the editor failed: ${error.message}`)
  return data
    .filter((team) => team.active || team.id === currentTeamId)
    .map(({ id, slug, name, active }) => ({ id, slug, name, active }))
}
