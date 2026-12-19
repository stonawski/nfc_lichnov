/**
 * Kickoff times from the FAČR sync.
 *
 * `matches.playing_at` holds the Prague wall clock labelled as UTC: a 15:00 kickoff in
 * Lichnov is stored as `15:00:00+00:00`. Reading it with `new Date()` and formatting it in
 * Europe/Prague would add the Czech offset a second time (+1 h in winter, +2 h in summer).
 * Everything that filters, compares or formats `playing_at` goes through this module.
 *
 * `kickoffInstant` turns a stored value into the real point in time. The `format*` helpers
 * take such an instant and print it in Prague time.
 */

const CLUB_TIME_ZONE = 'Europe/Prague'

const pragueParts = new Intl.DateTimeFormat('en-US', {
  timeZone: CLUB_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
})

function czech(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('cs-CZ', { timeZone: CLUB_TIME_ZONE, ...options })
}

const dateTimeFormat = czech({ dateStyle: 'full', timeStyle: 'short' })
const timeFormat = czech({ hour: 'numeric', minute: '2-digit' })
const shortDateFormat = czech({ weekday: 'short', day: 'numeric', month: 'numeric' })
const dateFormat = czech({ weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' })
const weekdayDateFormat = czech({ weekday: 'long', day: 'numeric', month: 'numeric' })
const weekdayYearFormat = czech({
  weekday: 'long',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
})
const longDateFormat = czech({ day: 'numeric', month: 'long', year: 'numeric' })
const monthFormat = czech({ month: 'long', year: 'numeric' })

/** Prague calendar and clock fields at `instantMs`. */
function pragueFields(instantMs: number) {
  return Object.fromEntries(
    pragueParts.formatToParts(new Date(instantMs)).map(({ type, value }) => [type, Number(value)]),
  ) as Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', number>
}

/** Prague wall clock at `instantMs`, written into a UTC timestamp. */
function pragueWallClockMs(instantMs: number): number {
  const part = pragueFields(instantMs)
  return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second)
}

/** Real point in time of a stored `playing_at` value. */
export function kickoffInstant(playingAt: string): Date {
  const wallClockMs = Date.parse(playingAt)
  // Subtract the Prague offset; the second pass corrects guesses that land across a DST switch.
  let instantMs = wallClockMs - (pragueWallClockMs(wallClockMs) - wallClockMs)
  instantMs = wallClockMs - (pragueWallClockMs(instantMs) - instantMs)
  return new Date(instantMs)
}

/** `instant` in the stored `playing_at` encoding, for filters such as "kickoff >= now". */
export function toPlayingAt(instant: Date): string {
  return new Date(pragueWallClockMs(instant.getTime())).toISOString()
}

/** "neděle 21. března 2027 v 15:00" */
export function formatKickoff(playingAt: string): string {
  return formatDateTime(kickoffInstant(playingAt))
}

/** "neděle 21. března 2027 v 15:00" */
export function formatDateTime(instant: Date): string {
  return dateTimeFormat.format(instant)
}

/** "15:00", "9:30" */
export function formatTime(instant: Date): string {
  return timeFormat.format(instant)
}

/** "ne 21. 3." */
export function formatShortDate(instant: Date): string {
  return shortDateFormat.format(instant)
}

/** "ne 21. 3. 2027" */
export function formatDate(instant: Date): string {
  return dateFormat.format(instant)
}

/**
 * "sobota 19. 12.", or "neděle 21. 3. 2027" when `reference` (usually now) falls in another
 * Prague calendar year than `instant`.
 */
export function formatWeekdayDate(instant: Date, reference?: Date): string {
  const otherYear =
    reference !== undefined &&
    pragueFields(instant.getTime()).year !== pragueFields(reference.getTime()).year
  return (otherYear ? weekdayYearFormat : weekdayDateFormat).format(instant)
}

/** "19. prosince 2026", e.g. for the publication date of a post. */
export function formatLongDate(instant: Date): string {
  return longDateFormat.format(instant)
}

/** "březen 2027" */
export function formatMonth(instant: Date): string {
  return monthFormat.format(instant)
}

const pad = (value: number) => String(value).padStart(2, '0')

/** Prague calendar day of `instant` as "2027-03-21", for grouping. */
export function pragueDayKey(instant: Date): string {
  const { year, month, day } = pragueFields(instant.getTime())
  return `${year}-${pad(month)}-${pad(day)}`
}

/** Prague calendar month of `instant` as "2027-03", for grouping. */
export function pragueMonthKey(instant: Date): string {
  return pragueDayKey(instant).slice(0, 7)
}

/**
 * Value for an `<input type="datetime-local">` showing `instant` in Prague time:
 * "2026-12-16T20:30". For real timestamps such as `news.published_at`, not for `playing_at`.
 */
export function toPragueDateTimeInput(instant: Date): string {
  return new Date(pragueWallClockMs(instant.getTime())).toISOString().slice(0, 16)
}

/** The instant a `datetime-local` value means in Prague time, or null for anything else. */
export function fromPragueDateTimeInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null
  const wallClock = `${value}:00Z`
  if (Number.isNaN(Date.parse(wallClock))) return null
  return kickoffInstant(wallClock)
}
