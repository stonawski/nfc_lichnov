import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  fitLogo,
  fullRowPartners,
  isWideLogo,
  type Partner,
  type PartnerTier,
  partners,
  partnersByTier,
} from '@/config/partners'

const TIER_ORDER: PartnerTier[] = ['general', 'main', 'partner', 'supporter']

describe('partners', () => {
  it('lists every tier in order, generální first', () => {
    const ranks = partners.map((partner) => TIER_ORDER.indexOf(partner.tier))
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
    expect(partners[0].name).toBe('Obec Lichnov')
  })

  it('has unique names', () => {
    const names = partners.map((partner) => partner.name)
    expect(new Set(names).size).toBe(names.length)
  })

  it('points every logo at a file in public/', () => {
    for (const { logo } of partners) {
      if (logo) expect(existsSync(join(process.cwd(), 'public', logo.src)), logo.src).toBe(true)
    }
  })

  it('links only to absolute web addresses', () => {
    for (const { url } of partners) {
      if (url) expect(url).toMatch(/^https?:\/\/[^/]+\./)
    }
  })
})

describe('partnersByTier', () => {
  it('groups every partner once, tiers in order with their Czech headings', () => {
    const groups = partnersByTier()
    expect(groups.map((group) => group.tier)).toEqual(TIER_ORDER)
    expect(groups[0].label).toBe('Generální partner')
    expect(groups.flatMap((group) => group.partners)).toEqual([...partners])
  })

  it('leaves out empty tiers', () => {
    const groups = partnersByTier([{ name: 'A', tier: 'supporter' }])
    expect(groups).toEqual([
      { tier: 'supporter', label: 'Podporovatelé', partners: [{ name: 'A', tier: 'supporter' }] },
    ])
  })
})

describe('isWideLogo', () => {
  it('marks banners from a 2.5 : 1 ratio', () => {
    expect(isWideLogo({ src: '/a.webp', width: 1600, height: 400 })).toBe(true)
    expect(isWideLogo({ src: '/a.webp', width: 250, height: 100 })).toBe(true)
    expect(isWideLogo({ src: '/a.webp', width: 1200, height: 600 })).toBe(false)
    expect(isWideLogo(undefined)).toBe(false)
  })
})

describe('fitLogo', () => {
  it('fills the height of the box with a square or upright logo', () => {
    expect(fitLogo({ src: '/a.webp', width: 311, height: 297 }, 224, 72)).toEqual({
      width: 75,
      height: 72,
    })
    expect(fitLogo({ src: '/a.webp', width: 184, height: 220 }, 184, 64)).toEqual({
      width: 54,
      height: 64,
    })
  })

  it('fills the width with a banner, and draws a small file at the box size', () => {
    expect(fitLogo({ src: '/a.webp', width: 1600, height: 400 }, 184, 64)).toEqual({
      width: 184,
      height: 46,
    })
    expect(fitLogo({ src: '/a.webp', width: 194, height: 38 }, 224, 72)).toEqual({
      width: 224,
      height: 44,
    })
  })
})

describe('fullRowPartners', () => {
  const partner = (name: string, width = 100, height = 100): Partner => ({
    name,
    tier: 'partner',
    logo: { src: '/a.webp', width, height },
  })

  it('spans the banners, and the last card of an odd rest', () => {
    const list = [partner('A'), partner('B'), partner('C'), partner('W', 1600, 400)]
    expect([...fullRowPartners(list)].sort()).toEqual(['C', 'W'])
  })

  it('leaves an even rest in pairs; a card without a logo is a regular card', () => {
    const list: Partner[] = [partner('A'), partner('W', 1280, 429), { name: 'N', tier: 'main' }]
    expect([...fullRowPartners(list)]).toEqual(['W'])
  })

  it('leaves no hole in the club list: every tier pairs up', () => {
    for (const group of partnersByTier()) {
      const full = fullRowPartners(group.partners)
      const halves = group.partners.filter((item) => !full.has(item.name)).length
      expect(halves % 2, group.tier).toBe(0)
    }
  })
})
