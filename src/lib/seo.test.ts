import { describe, expect, it } from 'vitest'

import {
  DESCRIPTION_LENGTH,
  isIndexable,
  isProductionHost,
  metaDescription,
  robotsFor,
  SITE_DESCRIPTION,
} from '@/lib/seo'

const SITE = new URL('https://nfclichnov.cz')

describe('metaDescription', () => {
  it('keeps a short text and collapses whitespace', () => {
    expect(metaDescription('  Muži vyhráli\n\n v Kateřinicích 3:1.  ')).toBe(
      'Muži vyhráli v Kateřinicích 3:1.',
    )
  })

  it('returns an empty string for empty input', () => {
    expect(metaDescription(null)).toBe('')
    expect(metaDescription(undefined)).toBe('')
    expect(metaDescription('   ')).toBe('')
  })

  it('cuts a long text on a word boundary and ends it with an ellipsis', () => {
    const text = 'Slovo '.repeat(40).trim()
    const result = metaDescription(text)
    expect(result.length).toBeLessThanOrEqual(DESCRIPTION_LENGTH + 1)
    expect(result.endsWith('Slovo…')).toBe(true)
    expect(result).not.toContain(' …')
  })

  it('drops punctuation left at the cut', () => {
    const text = `${'a'.repeat(10)}, ${'b'.repeat(10)}, ${'c'.repeat(10)}`
    expect(metaDescription(text, 24)).toBe(`${'a'.repeat(10)}, ${'b'.repeat(10)}…`)
  })

  it('cuts one very long word hard instead of returning almost nothing', () => {
    const result = metaDescription(`Ahoj ${'x'.repeat(300)}`, 50)
    expect(result).toHaveLength(50)
    expect(result.endsWith('…')).toBe(true)
  })

  it('keeps the site description within the limit', () => {
    expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(DESCRIPTION_LENGTH)
    expect(SITE_DESCRIPTION).toContain('Nový Jičín')
  })
})

describe('isProductionHost', () => {
  it('accepts the club domain with or without www, port or case', () => {
    expect(isProductionHost('nfclichnov.cz')).toBe(true)
    expect(isProductionHost('www.nfclichnov.cz')).toBe(true)
    expect(isProductionHost('NFCLichnov.cz:443')).toBe(true)
  })

  it('rejects previews, the old site and localhost', () => {
    expect(isProductionHost('nfc-lichnov.vercel.app')).toBe(false)
    expect(isProductionHost('nfc-lichnov.stonawskidaniel.workers.dev')).toBe(false)
    expect(isProductionHost('nfclichnov.wbs.cz')).toBe(false)
    expect(isProductionHost('localhost:3000')).toBe(false)
    expect(isProductionHost('nfclichnov.cz.evil.example')).toBe(false)
    expect(isProductionHost(null)).toBe(false)
  })
})

describe('isIndexable', () => {
  it('indexes only a production build on the club domain', () => {
    expect(isIndexable(SITE, undefined)).toBe(true)
    expect(isIndexable(SITE, 'production')).toBe(true)
    expect(isIndexable(SITE, 'preview')).toBe(false)
    expect(isIndexable(new URL('http://localhost:3000'), undefined)).toBe(false)
  })
})

describe('robotsFor', () => {
  it('opens the club domain except /admin and links the sitemap', () => {
    expect(robotsFor('nfclichnov.cz', SITE)).toEqual({
      rules: { userAgent: '*', allow: '/', disallow: '/admin' },
      sitemap: 'https://nfclichnov.cz/sitemap.xml',
    })
    expect(robotsFor('www.nfclichnov.cz', SITE).sitemap).toBe('https://nfclichnov.cz/sitemap.xml')
  })

  it('closes every other host', () => {
    for (const host of ['nfc-lichnov.vercel.app', 'localhost:3000', '', null]) {
      expect(robotsFor(host, SITE)).toEqual({ rules: { userAgent: '*', disallow: '/' } })
    }
  })
})
