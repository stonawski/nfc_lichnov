import { describe, expect, it } from 'vitest'

import { ariaCurrent, findActiveHref, footerClubNav, getMainNav, isItemActive } from './navigation'

const nav = getMainNav([
  { name: 'Muži', slug: 'muzi' },
  { name: 'Dorost', slug: 'dorost' },
])

function item(label: string) {
  const found = nav.find((entry) => entry.label === label)
  if (!found) throw new Error(`No nav item ${label}`)
  return found
}

describe('getMainNav', () => {
  it('lists Kontakt only as the separate call to action', () => {
    expect(nav.map((entry) => entry.label)).toEqual([
      'Aktuality',
      'Zápasy',
      'Týmy',
      'Klub',
      'Nábor',
      'E-shop',
    ])
  })

  it('gives every team its slug for the colour dot and keeps /tymy as the overview', () => {
    expect(item('Týmy').children).toEqual([
      {
        label: 'Muži',
        href: '/tymy/muzi',
        team: 'muzi',
        description: 'Zápasy · hráči · statistiky',
      },
      // Youth pages have no players or statistics (audit round 1).
      { label: 'Dorost', href: '/tymy/dorost', team: 'dorost', description: 'Zápasy · tréninky' },
    ])
    expect(item('Týmy').overview?.href).toBe('/tymy')
  })

  it('describes every Klub link for the dropdown', () => {
    for (const child of item('Klub').children ?? []) expect(child.description).toBeTruthy()
  })

  it('lists the club pages in the Klub dropdown and the footer', () => {
    const clubPages = ['/klub', '/klub/historie', '/klub/statistiky', '/klub/areal']
    expect(item('Klub').children?.map((child) => child.href)).toEqual(
      expect.arrayContaining(clubPages),
    )
    expect(footerClubNav.map((link) => link.href)).toEqual(expect.arrayContaining(clubPages))
  })

  it('selects Areál, not O klubu, on the grounds page', () => {
    expect(findActiveHref('/klub/areal', item('Klub').children ?? [])).toBe('/klub/areal')
  })
})

describe('active state', () => {
  it('picks the longest matching child', () => {
    expect(findActiveHref('/klub/historie', item('Klub').children ?? [])).toBe('/klub/historie')
    expect(findActiveHref('/klub', item('Klub').children ?? [])).toBe('/klub')
  })

  it('marks a group active for its children, also outside its own path', () => {
    expect(isItemActive('/galerie/ples-2026', item('Klub'))).toBe(true)
    expect(isItemActive('/tymy/muzi', item('Týmy'))).toBe(true)
    expect(isItemActive('/zapasy', item('Týmy'))).toBe(false)
  })

  it('never marks the external e-shop active', () => {
    expect(isItemActive('/', item('E-shop'))).toBe(false)
  })

  it('uses "page" on the page itself and "true" below it', () => {
    expect(ariaCurrent('/zapasy', '/zapasy', true)).toBe('page')
    expect(ariaCurrent('/zapasy/123', '/zapasy', true)).toBe('true')
    expect(ariaCurrent('/', '/zapasy', false)).toBeUndefined()
  })
})
