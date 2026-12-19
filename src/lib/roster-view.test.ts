import { describe, expect, it } from 'vitest'

import {
  type PlayerRecord,
  playerPhoto,
  positionCode,
  positionLabel,
  rosterByAppearances,
  staffRole,
  toPlayerView,
} from '@/lib/roster-view'

const R2 = 'https://pub-949c68a2607745a18d42898477705fc3.r2.dev'
const PHOTO_ID = '5716D20D-A177-47AB-B7E8-FFE4BCE0E44D'

function player(overrides: Partial<PlayerRecord>): PlayerRecord {
  return {
    id: 'p1',
    first_name: 'Petr',
    last_name: 'Novák',
    number: null,
    position: null,
    photo_url: null,
    facr_photo_url: null,
    matches_count: null,
    goals_count: null,
    yellow_cards: null,
    red_cards: null,
    ...overrides,
  }
}

describe('positionCode', () => {
  it('reads the codes with stray spacing or case', () => {
    expect(positionCode('GK')).toBe('GK')
    expect(positionCode(' gk ')).toBe('GK')
    expect(positionCode('rcm')).toBe('RCM')
  })

  it('maps Czech and English words to the codes', () => {
    expect(positionCode('Brankář')).toBe('GK')
    expect(positionCode('Střední  záložník')).toBe('CM')
    expect(positionCode('útočník')).toBe('ST')
    expect(positionCode('left back')).toBe('LB')
  })

  it('returns null for an unknown or missing position', () => {
    for (const value of ['XYZ', '', '  ', null]) expect(positionCode(value)).toBeNull()
  })
})

describe('positionLabel', () => {
  it('writes the Czech name of a known position', () => {
    expect(positionLabel('CB')).toBe('Stoper')
    expect(positionLabel('DM')).toBe('Defenzivní záložník')
  })

  it('keeps an unknown position as typed and says „Hráč" without one', () => {
    expect(positionLabel(' Libero ')).toBe('Libero')
    expect(positionLabel(null)).toBe('Hráč')
    expect(positionLabel('')).toBe('Hráč')
  })
})

describe('toPlayerView', () => {
  it('joins the name, labels the position and counts unknown numbers as 0', () => {
    expect(
      toPlayerView(player({ position: 'ST', matches_count: 12, goals_count: 3, red_cards: 1 })),
    ).toEqual({
      id: 'p1',
      name: 'Petr Novák',
      number: null,
      position: 'Útočník',
      photo: null,
      matches: 12,
      goals: 3,
      yellowCards: 0,
      redCards: 1,
    })
  })

  it('says „Hráč" for a row without a name', () => {
    expect(toPlayerView(player({ first_name: null, last_name: null })).name).toBe('Hráč')
  })
})

describe('rosterByAppearances', () => {
  it('lists the most matches first, then by last name, unknown counts last', () => {
    const roster = rosterByAppearances([
      player({ id: 'a', last_name: 'Zeman', matches_count: 5 }),
      player({ id: 'b', last_name: 'Adámek', matches_count: 12 }),
      player({ id: 'c', last_name: 'Čech', matches_count: 5 }),
      player({ id: 'd', last_name: 'Bílý', matches_count: null }),
    ])
    expect(roster.map((p) => p.id)).toEqual(['b', 'c', 'a', 'd'])
  })
})

describe('playerPhoto', () => {
  it('prefers the club photo', () => {
    expect(playerPhoto(`${R2}/players/x/a.webp`, null)).toBe(`${R2}/players/x/a.webp`)
  })

  it('moves dead is.fotbal.cz photos to the FAČR media host', () => {
    expect(
      playerPhoto(null, `https://is.fotbal.cz/media/osoby/${PHOTO_ID}/${PHOTO_ID}_crop.jpg`),
    ).toBe(`https://media.datastore1.fotbal.cz/media/osoby/${PHOTO_ID}/${PHOTO_ID}_crop.jpg`)
  })

  it('drops photos on hosts next/image does not allow', () => {
    expect(playerPhoto('https://example.com/a.jpg', null)).toBeNull()
    expect(playerPhoto(null, null)).toBeNull()
  })
})

describe('staffRole', () => {
  it('puts hand-typed roles into sentence case', () => {
    expect(staffRole('Hlavní Trenér')).toBe('Hlavní trenér')
    expect(staffRole(' Vedoucí mužstva ')).toBe('Vedoucí mužstva')
    expect(staffRole('')).toBeNull()
  })
})
