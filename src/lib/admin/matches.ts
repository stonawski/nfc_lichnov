import 'server-only'

import type { AuthClient } from '@/lib/admin/guard'
import { MATCH_STATE, awaitingReportBefore } from '@/lib/match-view'

/**
 * Matches awaiting their report („čeká na zápis"): `state = 2` and kicked off more than 24 hours
 * ago, in every season. The same rule as `matchStatus`.
 */
export async function countAwaitingReport(supabase: AuthClient): Promise<number> {
  const { count, error } = await supabase
    .from('matches')
    .select('id', { count: 'exact', head: true })
    .eq('state', MATCH_STATE.scheduled)
    .lt('playing_at', awaitingReportBefore(Date.now()))

  if (error) throw new Error(`Counting matches awaiting a report failed: ${error.message}`)
  return count ?? 0
}
