import { describe, expect, it } from 'vitest'

import { MIN_PITCH_PLAYERS, pitchLayout, showsPitch } from '@/lib/formation'
import type { LineupPlayer } from '@/lib/match-view'
import type { PositionCode } from '@/lib/roster-view'

function player(number: number, position: PositionCode | null): LineupPlayer {
  return {
    id: `p${number}`,
    number,
    name: `Hráč ${number}`,
    lastName: `${number}`,
    position,
    captain: false,
  }
}

describe('pitchLayout', () => {
  it('puts players with a position on its spot and lists the rest', () => {
    const { placed, unplaced } = pitchLayout([
      player(9, 'ST'),
      player(12, null),
      player(31, 'GK'),
      player(7, 'RB'),
      player(4, null),
    ])

    expect(placed.map((p) => [p.number, p.line, p.x, p.y])).toEqual([
      [31, 'goalkeeper', 50, 90],
      [7, 'defence', 84, 73],
      [9, 'attack', 50, 16],
    ])
    expect(unplaced.map((p) => p.number)).toEqual([12, 4])
  })

  it('keeps players of a row left to right when they do not collide', () => {
    const { placed } = pitchLayout([player(2, 'RB'), player(3, 'LB'), player(5, 'CB')])
    expect(placed.map((p) => [p.number, p.x])).toEqual([
      [3, 16],
      [5, 50],
      [2, 84],
    ])
  })

  it('spreads a crowded row evenly around the middle, keeping the order', () => {
    const { placed } = pitchLayout([player(8, 'CM'), player(6, 'CM'), player(10, 'RCM')])
    // Same position: lower number on the left; the right midfielder stays right.
    expect(placed.map((p) => [p.number, p.x])).toEqual([
      [6, 25],
      [8, 50],
      [10, 75],
    ])
  })

  it('spreads two players of the same position apart', () => {
    const { placed } = pitchLayout([player(5, 'CB'), player(4, 'CB')])
    expect(placed.map((p) => [p.number, p.x])).toEqual([
      [4, 37.5],
      [5, 62.5],
    ])
  })

  it('keeps a full back line inside the pitch', () => {
    const { placed } = pitchLayout([
      player(2, 'RB'),
      player(3, 'RCB'),
      player(4, 'CB'),
      player(5, 'LCB'),
      player(6, 'LB'),
    ])
    const xs = placed.map((p) => p.x)
    expect(placed.map((p) => p.number)).toEqual([6, 5, 4, 3, 2])
    expect(Math.min(...xs)).toBe(12)
    expect(Math.max(...xs)).toBe(88)
  })
})

describe('showsPitch', () => {
  it(`needs at least ${MIN_PITCH_PLAYERS} placed players`, () => {
    const codes: PositionCode[] = ['GK', 'CB', 'CM', 'ST', 'RB']
    const starters = codes.map((code, index) => player(index + 1, code))
    expect(showsPitch(pitchLayout(starters))).toBe(true)
    expect(showsPitch(pitchLayout([...starters.slice(0, 4), player(9, null)]))).toBe(false)
  })
})
