/**
 * Anti-spam for the public forms without third-party keys: a honeypot field, a minimum fill time
 * and a small per-IP rate limit kept in memory (per server instance, which is enough for a club
 * site). Pure functions; the server action passes the clock and the request headers in.
 */

/** Hidden field people never see. Anything typed into it marks a bot. */
export const HONEYPOT_FIELD = 'homepage'

/**
 * Milliseconds between showing the form and sending it, measured by the browser's own clock (so
 * a wrong clock on the phone does not matter) and added to the form data on submit.
 */
export const ELAPSED_FIELD = 'elapsed'

export const MIN_FILL_MS = 3000

export type SpamVerdict = 'ok' | 'honeypot' | 'too-fast'

export function checkSpam(formData: FormData): SpamVerdict {
  const honeypot = formData.get(HONEYPOT_FIELD)
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return 'honeypot'

  // Missing means the form was sent without our script (a bot posting directly).
  const elapsed = Number(formData.get(ELAPSED_FIELD))
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return 'too-fast'

  return 'ok'
}

/** First address in `x-forwarded-for` (set by Vercel), else `x-real-ip`, else „unknown". */
export function clientIp(headers: Pick<Headers, 'get'>): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || headers.get('x-real-ip')?.trim() || 'unknown'
}

export type RateLimiter = {
  /** Records one send for `key` and says whether it is still within the limit. */
  allow(key: string, now: number): boolean
  /** Keys (IP addresses) held in memory right now. */
  size(): number
}

/**
 * At most `limit` sends per `windowMs` per key. Every send first drops the keys whose sends all
 * left the window, so the memory holds only addresses of the last window (the privacy page,
 * `src/content/legal.ts`, says so).
 */
export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 5000,
}: {
  limit: number
  windowMs: number
  maxKeys?: number
}): RateLimiter {
  const hits = new Map<string, number[]>()

  function prune(now: number) {
    for (const [key, times] of hits) {
      const recent = times.filter((time) => now - time < windowMs)
      if (recent.length === 0) hits.delete(key)
      else hits.set(key, recent)
    }
  }

  return {
    allow(key, now) {
      prune(now)
      // Still full: forget the key seen longest ago, so memory stays bounded.
      if (hits.size >= maxKeys && !hits.has(key)) {
        const oldest = hits.keys().next().value
        if (oldest !== undefined) hits.delete(oldest)
      }
      const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs)
      if (recent.length >= limit) {
        hits.set(key, recent)
        return false
      }
      recent.push(now)
      hits.set(key, recent)
      return true
    },
    size() {
      return hits.size
    },
  }
}

/** Five sends per form and IP in ten minutes: two children and a correction still fit. */
export const FORM_RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 }
