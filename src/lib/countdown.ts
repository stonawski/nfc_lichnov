/**
 * Countdown to the next kickoff on the home page. Pure time arithmetic, unit tested; the
 * flip animation lives in `@/components/home/flip-countdown`. Kickoffs are real instants in ms
 * (already converted from `playing_at` by `@/lib/kickoff` on the server).
 */

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

/** After kickoff the card shows „Právě se hraje" this long, then the team's next match. */
export const LIVE_WINDOW_MS = 120 * MINUTE

export type CountdownParts = { days: number; hours: number; minutes: number; seconds: number }

export type CountdownDigits = Record<keyof CountdownParts, string>

/** Whole days, hours, minutes and seconds left in `ms`. Time already past counts as zero. */
export function splitCountdown(ms: number): CountdownParts {
  const total = Math.max(0, Math.floor(ms / SECOND))
  return {
    days: Math.floor(total / (24 * 60 * 60)),
    hours: Math.floor(total / (60 * 60)) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  }
}

/** The days tiles hold at most three digits. */
const MAX_DAYS = 999

const pad = (value: number) => String(value).padStart(2, '0')

/** Two digits per group, days up to three: "07", "95", "120". */
export function countdownDigits(parts: CountdownParts): CountdownDigits {
  return {
    days: pad(Math.min(parts.days, MAX_DAYS)),
    hours: pad(parts.hours),
    minutes: pad(parts.minutes),
    seconds: pad(parts.seconds),
  }
}

/** Czech noun form for `count`: 1 den, 2 až 4 dny, 0 and 5 or more dní. */
function plural(count: number, [one, few, many]: readonly [string, string, string]): string {
  if (count === 1) return `${count} ${one}`
  if (count >= 2 && count <= 4) return `${count} ${few}`
  return `${count} ${many}`
}

/** "95 dní, 3 hodiny a 12 minut" for screen readers; minutes are precise enough. */
export function countdownText({ days, hours, minutes }: CountdownParts): string {
  if (days === 0 && hours === 0 && minutes === 0) return 'méně než minuta'
  const parts = [
    days > 0 && plural(days, ['den', 'dny', 'dní']),
    (days > 0 || hours > 0) && plural(hours, ['hodina', 'hodiny', 'hodin']),
    plural(minutes, ['minuta', 'minuty', 'minut']),
  ].filter((part): part is string => Boolean(part))
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} a ${parts.at(-1)}` : parts[0]
}

export type FixturePhase = 'countdown' | 'live'

/** Before kickoff the card counts down; from kickoff until the window closes it is live. */
export function phaseAt(kickoffMs: number, now: number): FixturePhase {
  return now < kickoffMs ? 'countdown' : 'live'
}

/** Still the team's featured match at `now`: not kicked off, or within the live window. */
export function isFeatured(kickoffMs: number, now: number): boolean {
  return now < kickoffMs + LIVE_WINDOW_MS
}

/**
 * Index of the match the card shows at `now`, from kickoffs in ascending order: the first one
 * whose live window has not closed. When it closes the card rolls over to the next match.
 * -1 when every match is over.
 */
export function featuredIndex(kickoffsMs: readonly number[], now: number): number {
  return kickoffsMs.findIndex((kickoffMs) => isFeatured(kickoffMs, now))
}

/** Delay until the next whole second, so every tile flips on the second. */
export function msToNextSecond(now: number): number {
  return SECOND - (now % SECOND)
}

export const COUNTDOWN_UNITS = { SECOND, MINUTE, HOUR } as const
