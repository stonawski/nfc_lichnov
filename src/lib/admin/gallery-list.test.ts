import { describe, expect, it } from 'vitest'

import { type AdminGallerySummary, sortGalleriesNewestFirst } from '@/lib/admin/gallery-list'

function summary(id: string, patch: Partial<AdminGallerySummary> = {}): AdminGallerySummary {
  return {
    id,
    title: id,
    slug: id,
    published: true,
    eventDate: null,
    publishedAt: null,
    createdAt: '2026-01-01T10:00:00Z',
    coverImage: null,
    photoCount: 0,
    team: null,
    ...patch,
  }
}

const order = (rows: AdminGallerySummary[]) => sortGalleriesNewestFirst(rows).map((row) => row.id)

describe('sortGalleriesNewestFirst', () => {
  it('orders by event date, newest first', () => {
    expect(
      order([
        summary('oct', { eventDate: '2026-10-12' }),
        summary('dec', { eventDate: '2026-12-05' }),
        summary('sep', { eventDate: '2026-09-23' }),
      ]),
    ).toEqual(['dec', 'oct', 'sep'])
  })

  it('places galleries without a date by their creation time', () => {
    expect(
      order([
        summary('oct', { eventDate: '2026-10-12' }),
        summary('new-draft', { createdAt: '2026-12-18T19:00:00Z' }),
        summary('old-draft', { createdAt: '2026-08-01T08:00:00Z' }),
      ]),
    ).toEqual(['new-draft', 'oct', 'old-draft'])
  })

  it('breaks ties by creation time, then id', () => {
    expect(
      order([
        summary('b', { eventDate: '2026-10-12', createdAt: '2026-10-13T08:00:00Z' }),
        summary('c', { eventDate: '2026-10-12', createdAt: '2026-10-14T08:00:00Z' }),
        summary('a', { eventDate: '2026-10-12', createdAt: '2026-10-13T08:00:00Z' }),
      ]),
    ).toEqual(['c', 'a', 'b'])
  })

  it('accepts timestamps as event dates and does not change the input', () => {
    const rows = [
      summary('day', { eventDate: '2026-10-12' }),
      summary('stamp', { eventDate: '2026-10-12T18:00:00+00:00' }),
    ]
    expect(order(rows)).toEqual(['stamp', 'day'])
    expect(rows.map((row) => row.id)).toEqual(['day', 'stamp'])
  })
})
