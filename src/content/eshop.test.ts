import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { club } from '@/config/club'

import { formatPrice, shopProducts } from './eshop'

describe('formatPrice', () => {
  it('writes whole crowns with a non-breaking space before Kč', () => {
    expect(formatPrice(335)).toBe('335 Kč')
  })

  it('groups thousands the Czech way', () => {
    expect(formatPrice(1290).replace(/\s/g, ' ')).toBe('1 290 Kč')
  })
})

describe('shopProducts', () => {
  it('has unique product ids', () => {
    const ids = shopProducts.map((product) => product.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('links every product to its page in the club shop', () => {
    for (const product of shopProducts) {
      expect(product.href.startsWith(`${club.eshopUrl}${product.id}-`)).toBe(true)
    }
  })

  it('has a local photo for every product', () => {
    for (const product of shopProducts) {
      expect(product.image).toMatch(/^\/shop\/[a-z-]+\.webp$/)
      expect(existsSync(join(process.cwd(), 'public', product.image))).toBe(true)
    }
  })

  it('has whole, positive prices', () => {
    for (const product of shopProducts) {
      expect(Number.isInteger(product.price) && product.price > 0).toBe(true)
    }
  })
})
