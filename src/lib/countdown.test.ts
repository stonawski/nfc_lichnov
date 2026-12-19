import { describe, expect, it } from 'vitest'

import {
  COUNTDOWN_UNITS,
  LIVE_WINDOW_MS,
  NEAR_KICKOFF_MS,
  countdownDigits,
  countdownText,
  daysAheadText,
  featuredIndex,
  isFarAhead,
  isFeatured,
  msToNextSecond,
  phaseAt,
  pragueDaysUntil,
  splitCountdown,
} from '@/lib/countdown'

const { SECOND, MINUTE, HOUR } = COUNTDOWN_UNITS
const DAY = 24 * HOUR
// Muži, round 14: FK Trojanovice I vs NFC Lichnov, Sunday 21 March 2027 at 15:00 in Prague.
const KICKOFF = Date.parse('2027-03-21T14:00:00Z')

describe('splitCountdown', () => {
  it('splits into days, hours, minutes and seconds', () => {
    expect(splitCountdown(2 * DAY + 3 * HOUR + 4 * MINUTE + 5 * SECOND)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
    })
  })

  it('counts from now to a real kickoff', () => {
    const now = Date.parse('2026-12-16T12:00:00Z')
    expect(splitCountdown(KICKOFF - now)).toEqual({ days: 95, hours: 2, minutes: 0, seconds: 0 })
  })

  it('drops partial seconds instead of rounding up', () => {
    expect(splitCountdown(59 * SECOND + 999)).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 59,
    })
  })

  it('carries over at every boundary', () => {
    expect(splitCountdown(DAY - SECOND)).toEqual({ days: 0, hours: 23, minutes: 59, seconds: 59 })
    expect(splitCountdown(DAY)).toEqual({ days: 1, hours: 0, minutes: 0, seconds: 0 })
  })

  it('never goes negative', () => {
    expect(splitCountdown(0)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 })
    expect(splitCountdown(-5 * MINUTE)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  })
})

describe('countdownDigits', () => {
  it('pads every group to two digits', () => {
    expect(countdownDigits({ days: 7, hours: 3, minutes: 0, seconds: 9 })).toEqual({
      days: '07',
      hours: '03',
      minutes: '00',
      seconds: '09',
    })
  })

  it('lets days grow to three digits and caps them there', () => {
    expect(countdownDigits({ days: 120, hours: 0, minutes: 0, seconds: 0 }).days).toBe('120')
    expect(countdownDigits({ days: 1500, hours: 0, minutes: 0, seconds: 0 }).days).toBe('999')
  })
})

describe('countdownText', () => {
  it('uses Czech plural forms', () => {
    expect(countdownText({ days: 95, hours: 3, minutes: 12, seconds: 5 })).toBe(
      '95 dní, 3 hodiny a 12 minut',
    )
    expect(countdownText({ days: 1, hours: 1, minutes: 1, seconds: 0 })).toBe(
      '1 den, 1 hodina a 1 minuta',
    )
    expect(countdownText({ days: 2, hours: 0, minutes: 4, seconds: 0 })).toBe(
      '2 dny, 0 hodin a 4 minuty',
    )
  })

  it('leaves out empty leading units', () => {
    expect(countdownText({ days: 0, hours: 5, minutes: 0, seconds: 0 })).toBe('5 hodin a 0 minut')
    expect(countdownText({ days: 0, hours: 0, minutes: 3, seconds: 40 })).toBe('3 minuty')
  })

  it('says "méně než minuta" in the last minute', () => {
    expect(countdownText({ days: 0, hours: 0, minutes: 0, seconds: 40 })).toBe('méně než minuta')
  })
})

describe('"Právě se hraje" window', () => {
  it('counts down until kickoff', () => {
    expect(phaseAt(KICKOFF, KICKOFF - SECOND)).toBe('countdown')
    expect(isFeatured(KICKOFF, KICKOFF - SECOND)).toBe(true)
  })

  it('is live from kickoff for 120 minutes', () => {
    expect(LIVE_WINDOW_MS).toBe(120 * MINUTE)
    expect(phaseAt(KICKOFF, KICKOFF)).toBe('live')
    expect(isFeatured(KICKOFF, KICKOFF)).toBe(true)
    expect(phaseAt(KICKOFF, KICKOFF + 120 * MINUTE - SECOND)).toBe('live')
    expect(isFeatured(KICKOFF, KICKOFF + 120 * MINUTE - SECOND)).toBe(true)
  })

  it('closes 120 minutes after kickoff', () => {
    expect(isFeatured(KICKOFF, KICKOFF + 120 * MINUTE)).toBe(false)
  })
})

describe('featuredIndex (rollover)', () => {
  const NEXT = KICKOFF + 7 * DAY
  const kickoffs = [KICKOFF, NEXT, NEXT + 7 * DAY]

  it('shows the first match before and during its window', () => {
    expect(featuredIndex(kickoffs, KICKOFF - DAY)).toBe(0)
    expect(featuredIndex(kickoffs, KICKOFF + 90 * MINUTE)).toBe(0)
  })

  it('rolls over to the next match when the window closes', () => {
    expect(featuredIndex(kickoffs, KICKOFF + LIVE_WINDOW_MS)).toBe(1)
    expect(featuredIndex(kickoffs, NEXT + LIVE_WINDOW_MS)).toBe(2)
  })

  it('returns -1 when every match is over', () => {
    expect(featuredIndex(kickoffs, NEXT + 7 * DAY + LIVE_WINDOW_MS)).toBe(-1)
    expect(featuredIndex([], KICKOFF)).toBe(-1)
  })
})

describe('msToNextSecond', () => {
  it('waits until the next whole second', () => {
    expect(msToNextSecond(KICKOFF + 250)).toBe(750)
    expect(msToNextSecond(KICKOFF)).toBe(1000)
  })
})

describe('isFarAhead', () => {
  it('is true only beyond 14 days', () => {
    expect(isFarAhead(KICKOFF, KICKOFF - NEAR_KICKOFF_MS - 1)).toBe(true)
    expect(isFarAhead(KICKOFF, KICKOFF - NEAR_KICKOFF_MS)).toBe(false)
    expect(isFarAhead(KICKOFF, KICKOFF - DAY)).toBe(false)
    expect(isFarAhead(KICKOFF, KICKOFF + HOUR)).toBe(false)
  })
})

describe('pragueDaysUntil', () => {
  it('counts Prague calendar days, not 24 hour blocks', () => {
    // Saturday 20 March 2027 at 22:00 in Prague: 17 hours before kickoff, one day ahead.
    expect(pragueDaysUntil(KICKOFF, Date.parse('2027-03-20T21:00:00Z'))).toBe(1)
    // Sunday 21 March at 00:30 in Prague (23:30Z on the 20th): the same day.
    expect(pragueDaysUntil(KICKOFF, Date.parse('2027-03-20T23:30:00Z'))).toBe(0)
  })

  it('is not shifted by the change to summer time', () => {
    // 19 December 2026, 20:00 in Prague; summer time starts on 28 March, after the kickoff.
    expect(pragueDaysUntil(KICKOFF, Date.parse('2026-12-19T19:00:00Z'))).toBe(92)
    // 4 April 2027, 15:00 summer time, seen from 21 March in winter time.
    expect(pragueDaysUntil(Date.parse('2027-04-04T13:00:00Z'), KICKOFF)).toBe(14)
  })
})

describe('daysAheadText', () => {
  it('declines the noun after „za"', () => {
    expect(daysAheadText(1)).toBe('za 1 den')
    expect(daysAheadText(3)).toBe('za 3 dny')
    expect(daysAheadText(92)).toBe('za 92 dní')
  })
})
