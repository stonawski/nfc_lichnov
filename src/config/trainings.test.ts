import { describe, expect, it } from 'vitest'

import { clubMapUrl } from '@/config/club'
import {
  formatValidFrom,
  slotParts,
  trainingLabel,
  trainingParts,
  trainings,
} from '@/config/trainings'

/** No-break space: „1. 3. 2027" and „V zimě" stay on one line. */
const nbsp = String.fromCharCode(160)

describe('trainingLabel', () => {
  it('writes the days, times and place', () => {
    expect(trainingLabel('muzi')).toBe('Úterý a čtvrtek 16:30–18:30, Hřiště Lichnov')
    expect(trainingLabel('starsi-zaci')).toBe('Úterý a pátek 16:30–18:30, Hřiště Lichnov')
    expect(trainingLabel('predpripravka')).toBe('Pondělí a středa 16:00–17:00, Hřiště Lichnov')
  })

  it('covers all six teams', () => {
    expect(Object.keys(trainings).sort()).toEqual([
      'dorost',
      'mladsi-pripravka',
      'muzi',
      'predpripravka',
      'starsi-pripravka',
      'starsi-zaci',
    ])
  })

  it('returns null for a team without trainings', () => {
    expect(trainingLabel('veterani')).toBeNull()
  })
})

describe('trainingParts', () => {
  it('splits the slot into days, short days, time, place and map', () => {
    expect(trainingParts('muzi')).toEqual({
      days: 'Úterý a čtvrtek',
      shortDays: 'út a čt',
      time: '16:30–18:30',
      place: 'Hřiště Lichnov',
      mapUrl: clubMapUrl,
      remark: null,
    })
  })

  it('returns null for a team without trainings', () => {
    expect(trainingParts('veterani')).toBeNull()
  })
})

describe('slotParts', () => {
  const winter = {
    days: ['čt'],
    from: '17:00',
    to: '18:00',
    place: 'Tělocvična ZŠ',
    mapUrl: null,
  } as const

  it('adds the start date and the note as one remark', () => {
    expect(slotParts({ ...winter, validFrom: '2027-01-07', note: 'Přezůvky s sebou.' })).toEqual({
      days: 'Čtvrtek',
      shortDays: 'čt',
      time: '17:00–18:00',
      place: 'Tělocvična ZŠ',
      mapUrl: null,
      remark: `Platí od 7.${nbsp}1.${nbsp}2027. Přezůvky s${nbsp}sebou.`,
    })
  })

  it('keeps a remark with only one of the two', () => {
    expect(slotParts({ ...winter, validFrom: '2027-03-01' })?.remark).toBe(
      `Platí od 1.${nbsp}3.${nbsp}2027.`,
    )
    expect(slotParts({ ...winter, note: 'V hale.' })?.remark).toBe(`V${nbsp}hale.`)
  })

  it('returns null for a slot without days', () => {
    expect(slotParts({ ...winter, days: [] })).toBeNull()
  })
})

describe('formatValidFrom', () => {
  it('writes a Czech date without leading zeros', () => {
    expect(formatValidFrom('2027-03-01')).toBe(`1.${nbsp}3.${nbsp}2027`)
    expect(formatValidFrom('2026-11-15')).toBe(`15.${nbsp}11.${nbsp}2026`)
  })

  it('refuses anything but an ISO date', () => {
    expect(formatValidFrom('1. 3. 2027')).toBeNull()
    expect(formatValidFrom('')).toBeNull()
  })
})
