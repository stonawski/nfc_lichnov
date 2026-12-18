/** Pure helpers for league tables (`@/lib/standings`), unit tested. */

/**
 * A window of `size` rows around our row, as on Daniel's home page: two above and two below
 * when there is room, shifted at the top and the bottom of the table so it stays `size` long.
 * Without our row, the top of the table.
 */
export function standingsWindow<T extends { ours: boolean }>(rows: readonly T[], size = 5): T[] {
  if (rows.length <= size) return [...rows]
  const ours = rows.findIndex((row) => row.ours)
  if (ours === -1) return rows.slice(0, size)
  const start = Math.min(Math.max(0, ours - Math.floor(size / 2)), rows.length - size)
  return rows.slice(start, start + size)
}
