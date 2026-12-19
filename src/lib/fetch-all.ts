/** PostgREST answers at most this many rows per request (Supabase's default `max-rows`). */
export const PAGE_SIZE = 1000

type Page<T> = { data: T[] | null; error: { message: string } | null }

/**
 * Every row of a query, page by page: `page(from, to)` runs the query with `.range(from, to)`
 * (inclusive) and a stable order, and pages are read until one comes back short. The first
 * error throws with `label`.
 */
export async function fetchAllRows<T>(
  label: string,
  page: (from: number, to: number) => PromiseLike<Page<T>>,
  pageSize = PAGE_SIZE,
): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await page(from, from + pageSize - 1)
    if (error) throw new Error(`${label} failed: ${error.message}`)
    rows.push(...(data ?? []))
    if (!data || data.length < pageSize) return rows
  }
}
