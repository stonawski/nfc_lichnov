import { describe, expect, it } from 'vitest'

import {
  articleJsonLd,
  breadcrumbJsonLd,
  clubJsonLd,
  jsonLdScript,
  teamJsonLd,
} from '@/lib/json-ld'

const SITE = new URL('https://nfclichnov.cz')

describe('jsonLdScript', () => {
  it('escapes "<" so text cannot close the script element', () => {
    const script = jsonLdScript({ headline: 'Výhra </script><script>alert(1)</script>' })
    expect(script).not.toContain('<')
    expect(script).toContain('\\u003c/script>')
    expect(JSON.parse(script)).toEqual({ headline: 'Výhra </script><script>alert(1)</script>' })
  })

  it('serialises arrays', () => {
    expect(JSON.parse(jsonLdScript([{ a: 1 }, { b: '<' }]))).toEqual([{ a: 1 }, { b: '<' }])
  })
})

describe('clubJsonLd', () => {
  it('describes the club with its IČO and address', () => {
    const data = clubJsonLd(SITE)
    expect(data['@type']).toBe('SportsOrganization')
    expect(data['@id']).toBe('https://nfclichnov.cz/#klub')
    expect(data.identifier).toEqual({
      '@type': 'PropertyValue',
      propertyID: 'IČO',
      value: '60798572',
    })
    expect(data.url).toBe('https://nfclichnov.cz/')
    expect(data.logo).toBe('https://nfclichnov.cz/brand/nfc-logo.png')
  })
})

describe('teamJsonLd', () => {
  it('links the team to the club and never lists players', () => {
    const data = teamJsonLd({ name: 'Starší žáci', path: '/tymy/starsi-zaci' }, SITE)
    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'SportsTeam',
      name: 'NFC Lichnov Starší žáci',
      sport: 'Fotbal',
      url: 'https://nfclichnov.cz/tymy/starsi-zaci',
      parentOrganization: { '@id': 'https://nfclichnov.cz/#klub' },
    })
    expect(data).not.toHaveProperty('athlete')
  })
})

describe('articleJsonLd', () => {
  it('builds a NewsArticle with absolute URLs and dates', () => {
    const data = articleJsonLd(
      {
        title: 'Muži vyhráli',
        description: 'Perex',
        path: '/aktuality/muzi-vyhrali',
        image: 'https://media.example/news/1/cover.webp',
        publishedAt: '2026-12-01T10:00:00Z',
        updatedAt: '2026-12-02T10:00:00Z',
      },
      SITE,
    )
    expect(data).toMatchObject({
      '@type': 'NewsArticle',
      headline: 'Muži vyhráli',
      url: 'https://nfclichnov.cz/aktuality/muzi-vyhrali',
      image: ['https://media.example/news/1/cover.webp'],
      datePublished: '2026-12-01T10:00:00Z',
      dateModified: '2026-12-02T10:00:00Z',
      publisher: { '@id': 'https://nfclichnov.cz/#klub' },
    })
  })

  it('leaves out a missing image and dates', () => {
    const data = articleJsonLd(
      {
        title: 'T',
        description: 'D',
        path: '/aktuality/t',
        image: null,
        publishedAt: null,
        updatedAt: null,
      },
      SITE,
    )
    expect(data).not.toHaveProperty('image')
    expect(data).not.toHaveProperty('datePublished')
    expect(data).not.toHaveProperty('dateModified')
  })
})

describe('breadcrumbJsonLd', () => {
  it('starts at the home page and numbers the crumbs', () => {
    const data = breadcrumbJsonLd(
      [
        { name: 'Aktuality', path: '/aktuality' },
        { name: 'Muži vyhráli', path: '/aktuality/muzi-vyhrali' },
      ],
      SITE,
    )
    expect(data.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Úvod', item: 'https://nfclichnov.cz/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Aktuality',
        item: 'https://nfclichnov.cz/aktuality',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Muži vyhráli',
        item: 'https://nfclichnov.cz/aktuality/muzi-vyhrali',
      },
    ])
  })
})
