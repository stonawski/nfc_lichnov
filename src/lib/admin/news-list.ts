/** The admin's article table: order and title search. Pure, unit tested. */

export type AdminArticleSummary = {
  id: string
  title: string
  slug: string
  category: string | null
  published: boolean
  featured: boolean
  /** ISO timestamp, null for drafts that were never published. */
  publishedAt: string | null
  createdAt: string
}

function time(value: string | null): number {
  const parsed = value ? Date.parse(value) : NaN
  return Number.isNaN(parsed) ? -Infinity : parsed
}

/**
 * Newest first: by publication time, or creation time for drafts without one, so a fresh draft
 * sits at the top next to the latest posts.
 */
export function sortNewestFirst<T extends AdminArticleSummary>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) =>
      time(b.publishedAt ?? b.createdAt) - time(a.publishedAt ?? a.createdAt) ||
      time(b.createdAt) - time(a.createdAt) ||
      a.id.localeCompare(b.id),
  )
}

/** Lowercase without diacritics, so "zapas" finds "Zápas". */
export function searchKey(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('cs').trim()
}

/** Rows whose title contains every word of `query`, in any order. An empty query keeps all. */
export function filterByTitle<T extends { title: string }>(rows: T[], query: string): T[] {
  const words = searchKey(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return rows
  return rows.filter((row) => {
    const title = searchKey(row.title)
    return words.every((word) => title.includes(word))
  })
}
