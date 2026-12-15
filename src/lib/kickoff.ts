/**
 * Kickoff times from the FAČR sync.
 *
 * `matches.playing_at` holds the Prague wall clock labelled as UTC: a 15:00 kickoff in
 * Lichnov is stored as `15:00:00+00:00`. Reading it with `new Date()` and formatting it in
 * Europe/Prague would add the Czech offset a second time (+1 h in winter, +2 h in summer).
 * Everything that filters, compares or formats `playing_at` goes through this module.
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

const kickoffFormat = new Intl.DateTimeFormat('cs-CZ', {
  timeZone: CLUB_TIME_ZONE,
  dateStyle: 'full',
  timeStyle: 'short',
})

/** Prague wall clock at `instantMs`, written into a UTC timestamp. */
function pragueWallClockMs(instantMs: number): number {
  const part = Object.fromEntries(
    pragueParts.formatToParts(new Date(instantMs)).map(({ type, value }) => [type, Number(value)]),
  )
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
  return kickoffFormat.format(kickoffInstant(playingAt))
}
