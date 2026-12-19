import { describe, expect, it } from 'vitest'

import { type SitemapPost, sitemapEntries, STATIC_PATHS } from '@/lib/sitemap-entries'

const SITE = new URL('https://nfclichnov.cz')

function post(slug: string, overrides: Partial<SitemapPost> = {}): SitemapPost {
  return {
    slug,
    published: true,
    publishedAt: '2026-12-01T10:00:00+00:00',
    updatedAt: '2026-12-02T10:00:00+00:00',
    ...overrides,
  }
}

describe('sitemapEntries', () => {
  it('lists the static pages, teams, posts and galleries as absolute URLs', () => {
    const urls = sitemapEntries(
      {
        teams: ['muzi', 'starsi-zaci'],
        posts: [post('vyhra')],
        galleries: [post('ples')],
        matches: [],
      },
      SITE,
    ).map((entry) => entry.url)

    expect(urls.slice(0, STATIC_PATHS.length)).toEqual(
      STATIC_PATHS.map((path) => `https://nfclichnov.cz${path}`),
    )
    expect(urls).toContain('https://nfclichnov.cz/klub/areal')
    expect(urls).toContain('https://nfclichnov.cz/klub/statistiky')
    expect(urls).toContain('https://nfclichnov.cz/tymy/starsi-zaci')
    expect(urls).toContain('https://nfclichnov.cz/aktuality/vyhra')
    expect(urls).toContain('https://nfclichnov.cz/galerie/ples')
    expect(urls.some((url) => url.includes('/admin'))).toBe(false)
  })

  it('leaves out drafts and hidden galleries', () => {
    const urls = sitemapEntries(
      {
        teams: [],
        posts: [post('hotovo'), post('koncept', { published: false })],
        galleries: [post('skryta', { published: false })],
        matches: [],
      },
      SITE,
    ).map((entry) => entry.url)

    expect(urls).toContain('https://nfclichnov.cz/aktuality/hotovo')
    expect(urls.some((url) => url.includes('koncept'))).toBe(false)
    expect(urls.some((url) => url.includes('skryta'))).toBe(false)
  })

  it('uses the newer of update and publication as lastModified', () => {
    const [entry] = sitemapEntries(
      {
        teams: [],
        posts: [
          post('a', { publishedAt: '2026-12-05T08:00:00Z', updatedAt: '2026-12-01T08:00:00Z' }),
        ],
        galleries: [],
        matches: [],
      },
      SITE,
    ).slice(STATIC_PATHS.length)
    expect(entry.lastModified).toEqual(new Date('2026-12-05T08:00:00Z'))
  })

  it('omits lastModified without a valid date', () => {
    const [entry] = sitemapEntries(
      {
        teams: [],
        posts: [post('a', { publishedAt: null, updatedAt: 'nesmysl' })],
        galleries: [],
        matches: [],
      },
      SITE,
    ).slice(STATIC_PATHS.length)
    expect(entry).toEqual({ url: 'https://nfclichnov.cz/aktuality/a' })
  })

  it('lists match pages with the last sync change as lastModified', () => {
    const entries = sitemapEntries(
      {
        teams: [],
        posts: [],
        galleries: [],
        matches: [
          { id: '490d5253-f8ff-4768-b2ed-cbe7e10ba631', updatedAt: '2026-12-10T19:00:14Z' },
          { id: 'b5decfe7-8a02-4a67-ac2c-a3f54fb2b4de', updatedAt: null },
          { id: '', updatedAt: null },
        ],
      },
      SITE,
    ).slice(STATIC_PATHS.length)

    expect(entries).toEqual([
      {
        url: 'https://nfclichnov.cz/zapasy/490d5253-f8ff-4768-b2ed-cbe7e10ba631',
        lastModified: new Date('2026-12-10T19:00:14Z'),
      },
      { url: 'https://nfclichnov.cz/zapasy/b5decfe7-8a02-4a67-ac2c-a3f54fb2b4de' },
    ])
  })

  it('encodes slugs', () => {
    const urls = sitemapEntries(
      { teams: ['a b'], posts: [], galleries: [], matches: [] },
      SITE,
    ).map((entry) => entry.url)
    expect(urls).toContain('https://nfclichnov.cz/tymy/a%20b')
  })
})
