/**
 * Texts of /klub/areal. Source: Daniel's site on `main` (`ArealPage` in src/pages/StaticPages.tsx),
 * in his wording; only Czech typography is fixed. The address and GPS come from
 * `src/config/club.ts`. Every string goes through `bindShortWords`, so a one-letter preposition
 * never ends a line.
 */

import { bindShortWords } from '@/lib/typography'

/** Slug of the club's album with photos of the grounds (/galerie/areal). */
export const AREAL_GALLERY_SLUG = 'areal'

// ověřit s klubem
export const arealLead = bindShortWords(
  'Domácí hřiště klubu, tribuna pro fanoušky a zázemí, které se v Lichnově buduje už desítky let.',
)

/** Hero facts. Numbers from Daniel's site; the grass pitch opened in 1999 (club history). */
export const arealFacts: readonly { value: string; label: string }[] = [
  // ověřit s klubem
  { value: '1 000', label: 'kapacita' },
  // ověřit s klubem
  { value: 'cca 200', label: 'krytých míst' },
  // ověřit s klubem
  { value: '98 × 66 m', label: 'hlavní hřiště' },
  { value: '1999', label: 'travnatá plocha' },
]

/** „Zázemí" dark panel. */
export const arealGrounds = {
  // ověřit s klubem
  text: bindShortWords(
    'Areál tvoří jedno hlavní travnaté fotbalové hřiště. Na severní straně je částečně krytá tribuna. Součástí areálu je automatické zavlažování, výsledková tabule a velkoplošné zábrany za brankami.',
  ),
  // ověřit s klubem: Daniel's tiles; his „Správce hřiště" tile names a private person and is
  // left out until the club confirms it.
  tiles: {
    owner: 'Obec Lichnov',
    stand: 'Částečně krytá',
    pitch: 'Automatické zavlažování',
    goals: 'Velké zábrany',
  },
}

/** Gallery moment for the album „Areál". */
export const arealPhotos = {
  // ověřit s klubem
  text: bindShortWords(
    'Hlavní plocha, tribuna i klubové zázemí NFC Lichnov v jednom fotografickém albu.',
  ),
}

/** Anchor of „Kde nás najdete"; the match detail links there („Jak se k nám dostat"). */
export const AREAL_VISIT_ID = 'kde-nas-najdete'

export const arealVisitHref = `/klub/areal#${AREAL_VISIT_ID}`

/** „Kde nás najdete". */
export const arealVisit = {
  // ověřit s klubem
  lead: bindShortWords(
    'Při větších utkáních a turnajích počítejte s vyšším provozem v okolí areálu.',
  ),
}
