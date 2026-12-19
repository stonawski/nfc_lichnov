import { describe, expect, it } from 'vitest'

import { fetchAllRows } from '@/lib/fetch-all'

function source(total: number) {
  const calls: [number, number][] = []
  const rows = Array.from({ length: total }, (_, index) => index)
  const page = async (from: number, to: number) => {
    calls.push([from, to])
    return { data: rows.slice(from, to + 1), error: null }
  }
  return { calls, page }
}

describe('fetchAllRows', () => {
  it('reads pages until one comes back short', async () => {
    const { calls, page } = source(5)
    expect(await fetchAllRows('Test', page, 2)).toEqual([0, 1, 2, 3, 4])
    expect(calls).toEqual([
      [0, 1],
      [2, 3],
      [4, 5],
    ])
  })

  it('asks once more after a full last page', async () => {
    const { calls, page } = source(4)
    expect(await fetchAllRows('Test', page, 2)).toEqual([0, 1, 2, 3])
    expect(calls).toHaveLength(3)
  })

  it('throws the first error with the label', async () => {
    const page = async () => ({ data: null, error: { message: 'boom' } })
    await expect(fetchAllRows('Loading rows', page)).rejects.toThrow('Loading rows failed: boom')
  })
})
