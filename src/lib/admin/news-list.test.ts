import { describe, expect, it } from 'vitest'

import {
  type AdminArticleSummary,
  filterByTitle,
  searchKey,
  sortNewestFirst,
} from '@/lib/admin/news-list'
import { SYNC_STALE_AFTER_MS, isSyncStale } from '@/lib/admin/sync'

function row(id: string, publishedAt: string | null, createdAt: string): AdminArticleSummary {
  return {
    id,
    title: id,
    slug: id,
    category: null,
    published: publishedAt !== null,
    featured: false,
    publishedAt,
    createdAt,
  }
}

describe('sortNewestFirst', () => {
  it('orders by publication time, drafts by creation time', () => {
    const rows = [
      row('old', '2026-09-01T10:00:00Z', '2026-09-01T09:00:00Z'),
      row('draft', null, '2026-12-15T10:00:00Z'),
      row('new', '2026-12-01T10:00:00Z', '2026-11-30T10:00:00Z'),
      row('old-draft', null, '2026-08-01T10:00:00Z'),
    ]
    expect(sortNewestFirst(rows).map((r) => r.id)).toEqual(['draft', 'new', 'old', 'old-draft'])
  })

  it('does not change the input', () => {
    const rows = [row('a', null, '2026-01-01T00:00:00Z'), row('b', null, '2026-02-01T00:00:00Z')]
    sortNewestFirst(rows)
    expect(rows.map((r) => r.id)).toEqual(['a', 'b'])
  })
})

describe('filterByTitle', () => {
  const rows = [{ title: 'Derby s Hatí skončilo 2:1' }, { title: 'Nábor dětí do přípravky' }]

  it('ignores case and diacritics', () => {
    expect(searchKey(' ŽÁCI ')).toBe('zaci')
    expect(filterByTitle(rows, 'hati')).toEqual([rows[0]])
    expect(filterByTitle(rows, 'NÁBOR')).toEqual([rows[1]])
  })

  it('needs every word, in any order', () => {
    expect(filterByTitle(rows, 'pripravky nabor')).toEqual([rows[1]])
    expect(filterByTitle(rows, 'nabor derby')).toEqual([])
  })

  it('keeps everything for an empty query', () => {
    expect(filterByTitle(rows, '   ')).toBe(rows)
  })
})

describe('isSyncStale', () => {
  const now = Date.parse('2026-12-16T20:00:00Z')

  it('is fresh within 48 hours', () => {
    expect(isSyncStale('2026-12-16T06:00:00Z', now)).toBe(false)
    expect(isSyncStale(new Date(now - SYNC_STALE_AFTER_MS).toISOString(), now)).toBe(false)
  })

  it('is stale after 48 hours, without a sync, or with a broken value', () => {
    expect(isSyncStale(new Date(now - SYNC_STALE_AFTER_MS - 1).toISOString(), now)).toBe(true)
    expect(isSyncStale(null, now)).toBe(true)
    expect(isSyncStale('nikdy', now)).toBe(true)
  })
})
