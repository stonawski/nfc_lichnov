import { describe, expect, it } from 'vitest'

import {
  type PlayerRecord,
  groupRoster,
  playerPhoto,
  playerStats,
  positionGroup,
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

describe('positionGroup', () => {
  it('maps the codes found in Supabase', () => {
    expect(positionGroup('GK')).toBe('goalkeepers')
    for (const code of ['CB', 'LB', 'RB']) expect(positionGroup(code)).toBe('defenders')
    for (const code of ['DM', 'CM', 'RCM', 'AM']) expect(positionGroup(code)).toBe('midfielders')
    for (const code of ['LW', 'ST']) expect(positionGroup(code)).toBe('forwards')
  })

  it('accepts Czech words and stray spacing or case', () => {
    expect(positionGroup(' gk ')).toBe('goalkeepers')
    expect(positionGroup('Brankář')).toBe('goalkeepers')
    expect(positionGroup('útočník')).toBe('forwards')
  })

  it('puts empty and unknown values into „Ostatní"', () => {
    expect(positionGroup(null)).toBe('other')
    expect(positionGroup('')).toBe('other')
    expect(positionGroup('XYZ')).toBe('other')
  })
})

describe('groupRoster', () => {
  it('orders sections brankáři, obránci, záložníci, útočníci, ostatní and skips empty ones', () => {
    const groups = groupRoster([
      player({ id: 'a', position: 'ST' }),
      player({ id: 'b', position: null }),
      player({ id: 'c', position: 'GK' }),
      player({ id: 'd', position: 'CM' }),
    ])
    expect(groups.map((group) => group.label)).toEqual([
      'Brankáři',
      'Záložníci',
      'Útočníci',
      'Ostatní',
    ])
    expect(groups[0].players[0]).toMatchObject({ id: 'c', name: 'Petr Novák' })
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
