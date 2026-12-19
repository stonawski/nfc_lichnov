import { describe, expect, it } from 'vitest'

import type { PlayerView } from '@/lib/roster-view'
import { formatMetric, goalRate, metricLeader, metricValue, rankSeason } from '@/lib/season-stats'

function player(overrides: Partial<PlayerView>): PlayerView {
  return {
    id: 'p',
    name: 'Petr Novák',
    number: null,
    position: 'Hráč',
    photo: null,
    matches: 0,
    goals: 0,
    yellowCards: 0,
    redCards: 0,
    ...overrides,
  }
}

describe('goalRate', () => {
  it('divides goals by matches and is 0 without a match', () => {
    expect(goalRate({ goals: 3, matches: 12 })).toBe(0.25)
    expect(goalRate({ goals: 0, matches: 0 })).toBe(0)
  })
})

describe('metricValue', () => {
  it('reads every metric', () => {
    const p = player({ matches: 10, goals: 4, yellowCards: 2, redCards: 1 })
    expect(metricValue(p, 'goals')).toBe(4)
    expect(metricValue(p, 'matches')).toBe(10)
    expect(metricValue(p, 'yellow')).toBe(2)
    expect(metricValue(p, 'red')).toBe(1)
    expect(metricValue(p, 'rate')).toBe(0.4)
  })
})

describe('formatMetric', () => {
  it('writes counts as they are and the rate with two decimals and a comma', () => {
    expect(formatMetric(12, 'matches')).toBe('12')
    expect(formatMetric(1 / 3, 'rate')).toBe('0,33')
    expect(formatMetric(0, 'rate')).toBe('0,00')
  })
})

describe('rankSeason', () => {
  const players = [
    player({ id: 'a', name: 'Adam Zeman', goals: 2, matches: 10 }),
    player({ id: 'b', name: 'Boris Adámek', goals: 4, matches: 11 }),
    player({ id: 'c', name: 'Cyril Čech', goals: 2, matches: 12 }),
    player({ id: 'd', name: 'David Bílý', goals: 2, matches: 10 }),
    player({ id: 'e', name: 'Emil Malý', goals: 0, matches: 3 }),
  ]

  it('sorts by the metric, then goals, matches and name, and shares ranks on a tie', () => {
    const ranked = rankSeason(players, 'goals')
    expect(ranked.map((p) => p.id)).toEqual(['b', 'c', 'a', 'd', 'e'])
    expect(ranked.map((p) => p.rank)).toEqual([1, 2, 2, 2, 5])
    expect(ranked[0].value).toBe(4)
  })

  it('ranks the rate by its rounded value', () => {
    const ranked = rankSeason(
      [
        player({ id: 'x', name: 'X', goals: 1, matches: 3 }),
        player({ id: 'y', name: 'Y', goals: 2, matches: 6 }),
        player({ id: 'z', name: 'Z', goals: 1, matches: 2 }),
      ],
      'rate',
    )
    expect(ranked.map((p) => p.id)).toEqual(['z', 'y', 'x'])
    expect(ranked.map((p) => p.rank)).toEqual([1, 2, 2])
    expect(ranked[1].value).toBe(0.33)
  })
})

describe('metricLeader', () => {
  it('names the first player and counts the others level with them', () => {
    const leader = metricLeader(
      rankSeason(
        [
          player({ id: 'a', name: 'A', yellowCards: 2 }),
          player({ id: 'b', name: 'B', yellowCards: 2 }),
          player({ id: 'c', name: 'C', yellowCards: 1 }),
        ],
        'yellow',
      ),
    )
    expect(leader?.player.id).toBe('a')
    expect(leader?.others).toBe(1)
  })

  it('is null when nobody has a value yet', () => {
    expect(metricLeader(rankSeason([player({ id: 'a' }), player({ id: 'b' })], 'red'))).toBeNull()
    expect(metricLeader([])).toBeNull()
  })
})
