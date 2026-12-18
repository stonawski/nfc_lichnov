import { describe, expect, it } from 'vitest'

import { standingsWindow } from '@/lib/standings-view'

/** Ranks 1..count, ours at `oursRank` (0 for none). */
function table(count: number, oursRank: number) {
  return Array.from({ length: count }, (_, index) => ({
    rank: index + 1,
    ours: index + 1 === oursRank,
  }))
}

const ranks = (rows: { rank: number }[]) => rows.map((row) => row.rank)

describe('standingsWindow', () => {
  it('centres our row with two above and two below', () => {
    expect(ranks(standingsWindow(table(14, 7)))).toEqual([5, 6, 7, 8, 9])
  })

  it('shifts down at the top of the table', () => {
    expect(ranks(standingsWindow(table(14, 1)))).toEqual([1, 2, 3, 4, 5])
    expect(ranks(standingsWindow(table(14, 2)))).toEqual([1, 2, 3, 4, 5])
  })

  it('shifts up at the bottom of the table', () => {
    expect(ranks(standingsWindow(table(14, 14)))).toEqual([10, 11, 12, 13, 14])
    expect(ranks(standingsWindow(table(14, 13)))).toEqual([10, 11, 12, 13, 14])
  })

  it('returns the whole table when it is short', () => {
    expect(ranks(standingsWindow(table(4, 2)))).toEqual([1, 2, 3, 4])
  })

  it('returns the top of the table without our row', () => {
    expect(ranks(standingsWindow(table(14, 0)))).toEqual([1, 2, 3, 4, 5])
  })

  it('takes another size', () => {
    expect(ranks(standingsWindow(table(14, 7), 3))).toEqual([6, 7, 8])
  })
})
