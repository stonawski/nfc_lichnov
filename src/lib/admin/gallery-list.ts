/** The admin's gallery table: order and counts. Pure, unit tested. */

export type AdminGallerySummary = {
  id: string
  title: string
  slug: string
  published: boolean
  /** `galleries.event_date` as stored, null when not filled in. */
  eventDate: string | null
  publishedAt: string | null
  createdAt: string
  /** `cover_image`, else the first photo, else null. */
  coverImage: string | null
  photoCount: number
  team: { name: string } | null
}

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

function time(value: string | null): number {
  if (!value) return -Infinity
  const day = CALENDAR_DATE.exec(value)
  // A plain day sorts at its noon UTC, so it compares sensibly with timestamps.
  const parsed = day
    ? Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 12)
    : Date.parse(value)
  return Number.isNaN(parsed) ? -Infinity : parsed
}

/**
 * Newest first: by the event date the table shows, or by creation for galleries without one,
 * so a gallery created a minute ago is at the top until it gets a date.
 */
export function sortGalleriesNewestFirst<T extends AdminGallerySummary>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) =>
      time(b.eventDate ?? b.createdAt) - time(a.eventDate ?? a.createdAt) ||
      time(b.createdAt) - time(a.createdAt) ||
      a.id.localeCompare(b.id),
  )
}
