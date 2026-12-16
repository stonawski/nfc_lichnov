import { describe, expect, it } from 'vitest'

import {
  ANONYMOUS_PLAYER,
  hideYouthNames,
  isPenaltyRecord,
  type PlayerStat,
  rankPlayerStats,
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
  { id: 1, name: 'Bartoš', goals: 3, matches: 292 },
  { id: 2, name: 'Kašpárek', goals: 162, matches: 540 },
  { id: 3, name: 'Veselka', goals: 54, matches: 116 },
  { id: 4, name: 'Pančocha', goals: 54, matches: 142 },
  { id: 5, name: 'Michna', goals: 18, matches: 609 },
  { id: 6, name: 'Adámek', goals: 3, matches: 292 },
  { id: 7, name: 'Laga', goals: 0, matches: 335 },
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
