import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { type PartnerTier, partners, partnersByTier } from '@/config/partners'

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
