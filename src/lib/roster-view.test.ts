import { describe, expect, it } from 'vitest'

import {
  type PlayerRecord,
  groupRoster,
  isGoalkeeper,
  playerPhoto,
  playerStats,
  staffRole,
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
    ...overrides,
  }
}

describe('isGoalkeeper', () => {
  it('recognises GK and the Czech word, with stray spacing or case', () => {
    expect(isGoalkeeper('GK')).toBe(true)
    expect(isGoalkeeper(' gk ')).toBe(true)
    expect(isGoalkeeper('Brankář')).toBe(true)
  })

  it('treats every other or missing position as a field player', () => {
    for (const code of ['CB', 'CM', 'ST', 'XYZ', '']) expect(isGoalkeeper(code)).toBe(false)
    expect(isGoalkeeper(null)).toBe(false)
  })
})

describe('groupRoster', () => {
  it('puts goalkeepers first and everyone else into „Hráči" by appearances, then name', () => {
    const groups = groupRoster([
      player({ id: 'a', last_name: 'Zeman', position: 'ST', matches_count: 5 }),
      player({ id: 'b', last_name: 'Adámek', position: null, matches_count: 12 }),
      player({ id: 'c', last_name: 'Beňo', position: 'GK', matches_count: 12 }),
      player({ id: 'd', last_name: 'Čech', position: 'CM', matches_count: 5 }),
      player({ id: 'e', last_name: 'Bílý', position: 'CB', matches_count: null }),
    ])
    expect(groups.map((group) => group.label)).toEqual(['Brankáři', 'Hráči'])
    expect(groups[0].players.map((p) => p.id)).toEqual(['c'])
    // 12, then 5 (Čech before Zeman), then the unknown count last.
    expect(groups[1].players.map((p) => p.id)).toEqual(['b', 'd', 'a', 'e'])
  })

  it('leaves out „Brankáři" without a goalkeeper', () => {
    expect(groupRoster([player({ position: 'ST' })]).map((group) => group.label)).toEqual(['Hráči'])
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

describe('playerStats', () => {
  it('writes matches, goals and yellow cards with Czech plurals', () => {
    expect(playerStats({ matches: 12, goals: 3, yellowCards: 1 })).toBe('12 zápasů · 3 góly · 1 ŽK')
    expect(playerStats({ matches: 1, goals: 0, yellowCards: 0 })).toBe('1 zápas · 0 gólů · 0 ŽK')
  })

  it('leaves out unknown counts', () => {
    expect(playerStats({ matches: 5, goals: null, yellowCards: null })).toBe('5 zápasů')
    expect(playerStats({ matches: null, goals: null, yellowCards: null })).toBeNull()
  })
})

describe('staffRole', () => {
  it('puts hand-typed roles into sentence case', () => {
    expect(staffRole('Hlavní Trenér')).toBe('Hlavní trenér')
    expect(staffRole(' Vedoucí mužstva ')).toBe('Vedoucí mužstva')
    expect(staffRole('')).toBeNull()
  })
})
