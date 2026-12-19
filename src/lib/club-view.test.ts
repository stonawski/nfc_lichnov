import { describe, expect, it } from 'vitest'

import {
  ANONYMOUS_PLAYER,
  type ClubSeason,
  clubRecords,
  filterPlayerStats,
  hideYouthNames,
  isPenaltyRecord,
  type PlayerStat,
  rankPlayerStats,
  searchKey,
  seasonTurns,
} from '@/lib/club-view'

describe('isPenaltyRecord', () => {
  it('is true for four numbers', () => {
    expect(isPenaltyRecord('10–2–1–13')).toBe(true)
    expect(isPenaltyRecord('10-2-1-13')).toBe(true)
  })

  it('is false for wins, draws and losses', () => {
    expect(isPenaltyRecord('18–7–1')).toBe(false)
    expect(isPenaltyRecord('10 - 4 - 10')).toBe(false)
    expect(isPenaltyRecord('')).toBe(false)
  })
})

const players: PlayerStat[] = [
  { id: 1, name: 'Bartoš', goals: 3, matches: 292, active: false },
  { id: 2, name: 'Kašpárek', goals: 162, matches: 540, active: false },
  { id: 3, name: 'Veselka', goals: 54, matches: 116, active: true },
  { id: 4, name: 'Pančocha', goals: 54, matches: 142, active: false },
  { id: 5, name: 'Michna', goals: 18, matches: 609, active: false },
  { id: 6, name: 'Adámek', goals: 3, matches: 292, active: true },
  { id: 7, name: 'Laga', goals: 0, matches: 335, active: false },
]

describe('rankPlayerStats', () => {
  it('sorts by goals, then matches, then name, shares ranks and leaves out players without a goal', () => {
    expect(rankPlayerStats(players, 'goals').map(({ name, rank }) => [rank, name])).toEqual([
      [1, 'Kašpárek'],
      [2, 'Pančocha'],
      [2, 'Veselka'],
      [4, 'Michna'],
      [5, 'Adámek'],
      [5, 'Bartoš'],
    ])
  })

  it('sorts by matches, then goals, and keeps players without a goal', () => {
    expect(rankPlayerStats(players, 'matches').map(({ name, rank }) => [rank, name])).toEqual([
      [1, 'Michna'],
      [2, 'Kašpárek'],
      [3, 'Laga'],
      [4, 'Adámek'],
      [4, 'Bartoš'],
      [6, 'Pančocha'],
      [7, 'Veselka'],
    ])
  })

  it('does not change its input', () => {
    const copy = [...players]
    rankPlayerStats(players, 'goals')
    expect(players).toEqual(copy)
  })
})

describe('hideYouthNames', () => {
  const rows = [
    { name: 'Historický hráč', facrPlayerId: null },
    { name: 'Hráč mužů', facrPlayerId: 1 },
    { name: 'Dorostenec', facrPlayerId: 2 },
    { name: 'Dorostenec i v mužích', facrPlayerId: 3 },
    { name: 'Bez soupisky', facrPlayerId: 4 },
  ]
  const links = [
    { facrPlayerId: 1, teamSlug: 'muzi' },
    { facrPlayerId: 2, teamSlug: 'dorost' },
    { facrPlayerId: 3, teamSlug: 'dorost' },
    { facrPlayerId: 3, teamSlug: 'muzi' },
  ]

  it('hides only players on youth teams and on no team that shows names', () => {
    expect(hideYouthNames(rows, links).map((row) => row.name)).toEqual([
      'Historický hráč',
      'Hráč mužů',
      ANONYMOUS_PLAYER,
      'Dorostenec i v mužích',
      'Bez soupisky',
    ])
  })
})

describe('searchKey', () => {
  it('drops case, diacritics and extra spaces', () => {
    expect(searchKey('  Kašpárek   Antonín ')).toBe('kasparek antonin')
    expect(searchKey('ŘÍHA')).toBe('riha')
  })
})

describe('filterPlayerStats', () => {
  const ranked = rankPlayerStats(players, 'matches')

  it('finds names without diacritics and keeps the rank in the whole list', () => {
    expect(filterPlayerStats(ranked, { query: 'kasp', activeOnly: false })).toEqual([
      { ...players[1], rank: 2 },
    ])
  })

  it('needs every word of the query, in any order', () => {
    const named = [{ ...players[4], name: 'Michna Jiří' }]
    expect(filterPlayerStats(named, { query: 'jiri michna', activeOnly: false })).toHaveLength(1)
    expect(filterPlayerStats(named, { query: 'jiri novak', activeOnly: false })).toHaveLength(0)
  })

  it('shows everyone for a blank query and only current players with activeOnly', () => {
    expect(filterPlayerStats(ranked, { query: '  ', activeOnly: false })).toHaveLength(7)
    expect(
      filterPlayerStats(ranked, { query: '', activeOnly: true }).map((row) => row.name),
    ).toEqual(['Adámek', 'Veselka'])
  })
})

function season(ordinal: number, name: string, outcome: ClubSeason['outcome'] = null): ClubSeason {
  return {
    ordinal,
    season: name,
    matches: 26,
    record: '10–6–10',
    score: '40:40',
    points: 36,
    competition: 'Okresní přebor',
    position: 7,
    incomplete: false,
    outcome,
    nextCompetition: outcome ? '1. B třída' : null,
  }
}

// Newest first, as getClubSeasons returns them.
const seasons = [
  season(3, '1966/67'),
  season(2, '1965/66', 'relegation'),
  season(1, '1964/65', 'promotion'),
]

describe('clubRecords', () => {
  it('takes the leaders of matches and goals with the other count', () => {
    expect(clubRecords(players, seasons)).toEqual({
      matches: { name: 'Michna', value: 609, other: 18 },
      goals: { name: 'Kašpárek', value: 162, other: 540 },
      seasons: { count: 3, first: '1964/65', last: '1966/67' },
    })
  })

  it('has no leader when nobody has more than 0 and no seasons without rows', () => {
    const none = [{ id: 1, name: 'Nováček', goals: 0, matches: 0, active: true }]
    expect(clubRecords(none, [])).toEqual({ matches: null, goals: null, seasons: null })
  })
})

describe('seasonTurns', () => {
  it('lists promotions and relegations oldest first and counts them', () => {
    const { turns, promotions, relegations } = seasonTurns(seasons)
    expect(turns.map((turn) => [turn.season, turn.outcome])).toEqual([
      ['1964/65', 'promotion'],
      ['1965/66', 'relegation'],
    ])
    expect([promotions, relegations]).toEqual([1, 1])
  })
})
