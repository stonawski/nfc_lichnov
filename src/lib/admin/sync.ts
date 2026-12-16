/** Health of the daily FAČR sync, for the admin dashboard. Pure, unit tested. */

/** The sync runs daily; two missed runs are worth a warning. */
export const SYNC_STALE_AFTER_MS = 48 * 60 * 60 * 1000

/** Whether the last sync (max `matches.last_synced_at`) is older than 48 hours, or missing. */
export function isSyncStale(lastSyncedAt: string | null, now: number): boolean {
  if (!lastSyncedAt) return true
  const time = Date.parse(lastSyncedAt)
  if (Number.isNaN(time)) return true
  return now - time > SYNC_STALE_AFTER_MS
}
