/**
 * Where the starting XI stands on the formation pitch of the match detail. Pure functions, no
 * I/O, unit tested.
 *
 * FAČR reports carry no formation: the only position in a report is "goalkeeper". The pitch
 * therefore uses each player's usual position from the club's player record and places only the
 * players who have one; the rest are listed under the pitch. Daniel's pitch on `main` filled the
 * gaps by fitting everyone into 4-4-2 or 4-2-3-1, which put players without a position on spots
 * nobody recorded.
 */

import type { LineupPlayer } from '@/lib/match-view'
import type { PositionCode } from '@/lib/roster-view'

/** Rows of the pitch, from our goal (bottom) to the opponent's (top). */
export type PitchLine =
  'goalkeeper' | 'defence' | 'defensive-midfield' | 'midfield' | 'attacking-midfield' | 'attack'

/** Height of each row in percent of the pitch, 0 at the top. */
const LINE_Y: Record<PitchLine, number> = {
  goalkeeper: 90,
  defence: 73,
  'defensive-midfield': 59,
  midfield: 46,
  'attacking-midfield': 32,
  attack: 16,
}

/**
 * Row and preferred spot across the pitch (percent, 0 = left touchline as the team attacks
 * upwards) per position. Spots follow `tacticalPositionPoint` on `main`.
 */
const POSITION_SPOT: Record<PositionCode, { line: PitchLine; x: number }> = {
  GK: { line: 'goalkeeper', x: 50 },
  RB: { line: 'defence', x: 84 },
  RCB: { line: 'defence', x: 63 },
  CB: { line: 'defence', x: 50 },
  LCB: { line: 'defence', x: 37 },
  LB: { line: 'defence', x: 16 },
  DM: { line: 'defensive-midfield', x: 50 },
  RCM: { line: 'midfield', x: 68 },
  CM: { line: 'midfield', x: 50 },
  LCM: { line: 'midfield', x: 32 },
  AM: { line: 'attacking-midfield', x: 50 },
  RW: { line: 'attack', x: 76 },
  LW: { line: 'attack', x: 24 },
  ST: { line: 'attack', x: 50 },
}

/** Two players of a row closer than this (percent of the width) would cover each other's names. */
const MIN_GAP = 20
/** Widest spacing when a crowded row is spread out evenly. */
const SPREAD_STEP = 25
/** A spread row stays between these edges. */
const EDGE = 12

/** Fewer placed players than this leave the pitch mostly empty: the plain list is clearer. */
export const MIN_PITCH_PLAYERS = 5

export type PlacedPlayer = LineupPlayer & {
  position: PositionCode
  line: PitchLine
  /** Centre of the player's marker in percent of the pitch width and height. */
  x: number
  y: number
}

export type PitchLayout = {
  /** Players on the pitch, from the goalkeeper up, left to right within a row. */
  placed: PlacedPlayer[]
  /** Starters without a known position, in the given order. */
  unplaced: LineupPlayer[]
}

const LINE_ORDER = Object.keys(LINE_Y) as PitchLine[]

/** Spots of one row, left to right: the preferred ones, or an even spread when two collide. */
function rowSpots(preferred: number[]): number[] {
  const crowded = preferred.some((x, index) => index > 0 && x - preferred[index - 1] < MIN_GAP)
  if (!crowded) return preferred

  const step = Math.min(SPREAD_STEP, (100 - 2 * EDGE) / (preferred.length - 1))
  const start = 50 - (step * (preferred.length - 1)) / 2
  return preferred.map((_, index) => start + index * step)
}

/** Splits the starters into players on the pitch (by their position) and players without one. */
export function pitchLayout(starters: LineupPlayer[]): PitchLayout {
  const unplaced = starters.filter((player) => player.position === null)
  const placed: PlacedPlayer[] = []

  for (const line of LINE_ORDER) {
    const row = starters
      .flatMap((player) => {
        const position = player.position
        if (!position || POSITION_SPOT[position].line !== line) return []
        return [{ ...player, position, line, x: POSITION_SPOT[position].x, y: LINE_Y[line] }]
      })
      // Left to right; players of the same position by shirt number.
      .sort(
        (a, b) =>
          a.x - b.x ||
          (a.number ?? Number.MAX_SAFE_INTEGER) - (b.number ?? Number.MAX_SAFE_INTEGER),
      )

    const spots = rowSpots(row.map((player) => player.x))
    row.forEach((player, index) => placed.push({ ...player, x: spots[index] }))
  }

  return { placed, unplaced }
}

/** The pitch is worth showing only with enough placed players. */
export function showsPitch(layout: PitchLayout): boolean {
  return layout.placed.length >= MIN_PITCH_PLAYERS
}
