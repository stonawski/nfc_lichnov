/**
 * E-shop section on the home page (DESIGN.md v2, 7, Sociální sítě a e-shop). The shop runs on
 * Kastomi (`club.eshopUrl`); this site only points to it. The product list is a hand-picked
 * selection, checked against the shop on 19 Dec 2026: Daniel's picks that are still on sale,
 * plus the zip hoodie and the T-shirt in place of the tracksuit, which the shop no longer sells.
 * Product photos are copies from the shop in `public/shop/` (640 px WebP). Prices change in the
 * shop, so the section says that the shop has the current ones.
 */

import { club } from '@/config/club'
import { bindShortWords } from '@/lib/typography'

export type ShopProduct = {
  /** Kastomi product id, the start of its URL. */
  id: number
  title: string
  category: 'Oblečení' | 'Doplňky'
  /** Whole crowns, as the shop lists them. */
  price: number
  /** Photo in `public/shop/`. */
  image: string
  href: string
}

/** „887 Kč" with a non-breaking space, so the price never wraps. */
export function formatPrice(crowns: number): string {
  return `${crowns.toLocaleString('cs-CZ')} Kč`
}

function productUrl(id: number, slug: string): string {
  return new URL(`${id}-${slug}`, club.eshopUrl).toString()
}

export const shopProducts: readonly ShopProduct[] = [
  {
    id: 3891,
    title: 'Mikina se zipem',
    category: 'Oblečení',
    price: 887,
    image: '/shop/mikina-se-zipem.webp',
    href: productUrl(3891, 'mikina-se-zipem'),
  },
  {
    id: 3888,
    title: 'Tričko NFC Lichnov',
    category: 'Oblečení',
    price: 335,
    image: '/shop/tricko.webp',
    href: productUrl(3888, 'tricko-nfc-lichnov'),
  },
  {
    id: 3985,
    title: 'Polotričko s proužky',
    category: 'Oblečení',
    price: 464,
    image: '/shop/polotricko.webp',
    href: productUrl(3985, 'polotricko-s-prouzky'),
  },
  {
    id: 4084,
    title: 'Tréninkové šortky',
    category: 'Oblečení',
    price: 335,
    image: '/shop/treninkove-sortky.webp',
    href: productUrl(4084, 'treninkove-sortky'),
  },
  {
    id: 3894,
    title: 'Pletená zimní šála',
    category: 'Doplňky',
    price: 279,
    image: '/shop/sala.webp',
    href: productUrl(3894, 'pletena-zimni-sala'),
  },
  {
    id: 3898,
    title: 'Hrnek s logem',
    category: 'Doplňky',
    price: 209,
    image: '/shop/hrnek.webp',
    href: productUrl(3898, 'hrnek-s-logem-a-personalizaci'),
  },
]

export const eshopText = {
  eyebrow: 'Klubový e-shop',
  title: 'NFC nosíme',
  accent: 'i mimo hřiště.',
  lead: bindShortWords(
    'Klubové oblečení a doplňky na hřiště i na každý den. Objednávky vyřizuje e-shop Kastomi.',
  ),
  note: bindShortWords('Aktuální ceny a velikosti najdete v e-shopu.'),
}
