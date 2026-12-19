import { describe, expect, it } from 'vitest'

import {
  formatDate,
  formatKickoff,
  formatLongDate,
  formatMonth,
  formatShortDate,
  formatTime,
  formatWeekdayDate,
  fromPragueDateTimeInput,
  kickoffInstant,
  pragueDayKey,
  toPlayingAt,
  toPragueDateTimeInput,
} from '@/lib/kickoff'

// Prague switches to summer time on 2027-03-28 (02:00 CET -> 03:00 CEST) and back to winter
// time on 2026-10-25 (03:00 CEST -> 02:00 CET). Both days carry real fixtures.

describe('kickoffInstant', () => {
  it('subtracts the summer offset (+2 h)', () => {
    expect(kickoffInstant('2026-08-16T16:30:00+00:00').toISOString()).toBe(
      '2026-08-16T14:30:00.000Z',
    )
  })

  it('subtracts the winter offset (+1 h)', () => {
    expect(kickoffInstant('2026-11-07T14:00:00+00:00').toISOString()).toBe(
      '2026-11-07T13:00:00.000Z',
    )
  })

  it('handles the day summer time starts', () => {
    expect(kickoffInstant('2027-03-27T15:00:00+00:00').toISOString()).toBe(
      '2027-03-27T14:00:00.000Z',
    )
    expect(kickoffInstant('2027-03-28T15:00:00+00:00').toISOString()).toBe(
      '2027-03-28T13:00:00.000Z',
    )
  })

  it('handles the day summer time ends', () => {
    expect(kickoffInstant('2026-10-24T14:30:00+00:00').toISOString()).toBe(
      '2026-10-24T12:30:00.000Z',
    )
    expect(kickoffInstant('2026-10-25T14:00:00+00:00').toISOString()).toBe(
      '2026-10-25T13:00:00.000Z',
    )
  })

  it('moves a wall clock skipped by the spring switch forward', () => {
    // 02:30 does not exist on 2027-03-28; it lands on 03:30 CEST.
    expect(kickoffInstant('2027-03-28T02:30:00+00:00').toISOString()).toBe(
      '2027-03-28T01:30:00.000Z',
    )
  })

  it('reads a wall clock repeated by the autumn switch as winter time', () => {
    expect(kickoffInstant('2026-10-25T02:30:00+00:00').toISOString()).toBe(
      '2026-10-25T01:30:00.000Z',
    )
  })

  it('round-trips through toPlayingAt', () => {
    for (const playingAt of [
      '2026-08-16T16:30:00.000Z',
      '2026-10-25T14:00:00.000Z',
      '2027-03-28T15:00:00.000Z',
      '2026-12-31T23:30:00.000Z',
    ]) {
      expect(toPlayingAt(kickoffInstant(playingAt))).toBe(playingAt)
    }
  })
})

describe('formatting in Prague time', () => {
  it('prints the stored wall clock on both DST switch days', () => {
    expect(formatTime(kickoffInstant('2027-03-28T15:00:00+00:00'))).toBe('15:00')
    expect(formatTime(kickoffInstant('2026-10-25T14:00:00+00:00'))).toBe('14:00')
    expect(formatKickoff('2027-03-28T15:00:00+00:00')).toBe('neděle 28. března 2027 v 15:00')
  })

  it('keeps a late kickoff on its Prague day', () => {
    const instant = kickoffInstant('2026-12-31T23:30:00+00:00')
    expect(pragueDayKey(instant)).toBe('2026-12-31')
    expect(formatMonth(instant)).toBe('prosinec 2026')
    expect(formatShortDate(instant)).toBe('čt 31. 12.')
    expect(formatDate(instant)).toBe('čt 31. 12. 2026')
    expect(formatWeekdayDate(instant)).toBe('čtvrtek 31. 12.')
    expect(formatLongDate(instant)).toBe('31. prosince 2026')
  })

  it('adds the year to the weekday date only for a kickoff in another Prague year', () => {
    const march = kickoffInstant('2027-03-21T15:00:00+00:00')
    expect(formatWeekdayDate(march, new Date('2026-12-19T12:00:00Z'))).toBe('neděle 21. 3. 2027')
    expect(formatWeekdayDate(march, new Date('2027-01-02T12:00:00Z'))).toBe('neděle 21. 3.')
    // 23:30 UTC on 31 December is already New Year in Prague.
    expect(formatWeekdayDate(march, new Date('2026-12-31T23:30:00Z'))).toBe('neděle 21. 3.')
  })
})

describe('datetime-local values in Prague time', () => {
  it('shows an instant as the Prague wall clock, in winter and in summer', () => {
    expect(toPragueDateTimeInput(new Date('2026-12-16T19:30:00Z'))).toBe('2026-12-16T20:30')
    expect(toPragueDateTimeInput(new Date('2027-06-01T08:05:59Z'))).toBe('2027-06-01T10:05')
  })

  it('reads a value back as the instant it means', () => {
    expect(fromPragueDateTimeInput('2026-12-16T20:30')?.toISOString()).toBe(
      '2026-12-16T19:30:00.000Z',
    )
    expect(fromPragueDateTimeInput('2027-06-01T10:05')?.toISOString()).toBe(
      '2027-06-01T08:05:00.000Z',
    )
  })

  it('is null for incomplete or invalid values', () => {
    expect(fromPragueDateTimeInput('')).toBeNull()
    expect(fromPragueDateTimeInput('2026-12-16')).toBeNull()
    expect(fromPragueDateTimeInput('2026-13-45T25:00')).toBeNull()
  })
})
