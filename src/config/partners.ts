/**
 * Club partners in display order, grouped by tier. Logos live in `public/sponsors/`; width and
 * height are the file's own pixel size. Partners without a logo file are shown by name.
 *
 * URLs come from the club or from the old wbs site (migration/parsed/partners.json of the
 * previous project); none are made up. Where the old http link redirects to https, the https
 * address is used. Unused files kept in public/sponsors/: autohorecka.webp (Auto Horečka, no
 * longer a partner) and stihl.webp (Agrocar's Stihl logo, carries a converter watermark).
 */

export type PartnerTier = 'general' | 'main' | 'partner' | 'supporter'

export const PARTNER_TIER_LABELS: Record<PartnerTier, string> = {
  general: 'Generální partner',
  main: 'Hlavní partneři',
  partner: 'Partneři',
  supporter: 'Podporovatelé',
}

export type PartnerLogo = { src: string; width: number; height: number }

export type Partner = {
  name: string
  tier: PartnerTier
  url?: string
  logo?: PartnerLogo
}

export const partners: readonly Partner[] = [
  {
    name: 'Obec Lichnov',
    tier: 'general',
    url: 'https://www.lichnov.cz',
    logo: { src: '/sponsors/obec.webp', width: 184, height: 220 },
  },
  { name: 'Národní sportovní agentura', tier: 'main', url: 'https://agenturasport.cz' },
  {
    name: 'EPO Gearmot',
    tier: 'main',
    // Trimmed to the logo with a 12 px white margin (the original file was two thirds padding).
    logo: { src: '/sponsors/epo-gearmot.webp', width: 311, height: 297 },
  },
  {
    name: 'Nord PLD s.r.o.',
    tier: 'partner',
    logo: { src: '/sponsors/nord.webp', width: 475, height: 350 },
  },
  {
    name: 'Hummel',
    tier: 'partner',
    // The old site linked the Hummel logo to Inasport, the Czech Hummel distributor.
    url: 'https://www.inasport.cz',
    logo: { src: '/sponsors/hummel.webp', width: 249, height: 202 },
  },
  {
    name: 'Rožnovská travní semena s.r.o.',
    tier: 'partner',
    url: 'https://www.roznovska-travni.cz',
    logo: { src: '/sponsors/roznov.webp', width: 203, height: 199 },
  },
  {
    name: 'Tomáš Střalka (Dům Krmiva Zahrada)',
    tier: 'partner',
    logo: { src: '/sponsors/stralka.webp', width: 1600, height: 400 },
  },
  {
    name: 'Agrocar Stihl',
    tier: 'partner',
    // As on the old site: agrocar.cz does not answer over https.
    url: 'http://www.agrocar.cz/',
    // Trimmed to the wordmark with a 6 px white margin (the original 200 × 150 file was padding).
    logo: { src: '/sponsors/agrocar-logo.webp', width: 194, height: 38 },
  },
  {
    name: 'ZD Javorník a.s.',
    tier: 'partner',
    logo: { src: '/sponsors/zd_javornik.webp', width: 1280, height: 429 },
  },
  {
    name: 'Allianz, Ing. Jiří Holub',
    tier: 'supporter',
    logo: { src: '/sponsors/holub.webp', width: 1600, height: 400 },
  },
  {
    name: 'Kamenictví Oczadly',
    tier: 'supporter',
    url: 'https://kamenictvi-oczadly.cz',
    logo: { src: '/sponsors/oczadly.webp', width: 1217, height: 600 },
  },
  {
    name: 'Klempířství a pokrývačství Zdeněk Matúš',
    tier: 'supporter',
    logo: { src: '/sponsors/matus.webp', width: 1200, height: 600 },
  },
  {
    // From the old site's ad (img1.jpg.jpg), resized to 400px.
    name: 'Japstav Morava s.r.o.',
    tier: 'supporter',
    // As on the old site: japstav.cz does not answer over https.
    url: 'http://www.japstav.cz/?clanek=134',
    logo: { src: '/sponsors/japstav.webp', width: 400, height: 299 },
  },
]

/** From this width to height ratio a logo is a banner (DKZ Střalka, ZD Javorník, Allianz). */
export const WIDE_LOGO_RATIO = 2.5

export function isWideLogo(logo: PartnerLogo | undefined): boolean {
  return logo !== undefined && logo.width / logo.height >= WIDE_LOGO_RATIO
}

/**
 * The largest size of a logo inside a `maxWidth` × `maxHeight` box at the file's own ratio, in
 * whole px. Small files are drawn larger than their pixels, so the box never depends on the file.
 */
export function fitLogo(
  logo: PartnerLogo,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  const scale = Math.min(maxWidth / logo.width, maxHeight / logo.height)
  return {
    width: Math.max(1, Math.round(logo.width * scale)),
    height: Math.max(1, Math.round(logo.height * scale)),
  }
}

/**
 * Below 768 px the logo cards of /klub/partneri stand in two columns: a banner logo takes both,
 * and so does the last of an odd number of the other cards, so no row keeps a hole. Returns the
 * names of the partners whose card spans both columns.
 */
export function fullRowPartners(list: readonly Partner[]): Set<string> {
  const wide = list.filter((partner) => isWideLogo(partner.logo))
  const others = list.filter((partner) => !isWideLogo(partner.logo))
  const full = new Set(wide.map((partner) => partner.name))
  if (others.length % 2 === 1) full.add(others[others.length - 1].name)
  return full
}

/** The tiers whose partners get the larger cards in the strip's top row. */
const LEAD_TIER_LABELS: Partial<Record<PartnerTier, string>> = {
  general: 'Generální partner',
  main: 'Hlavní partner',
}

/** „Generální partner" or „Hlavní partner" for a partner of the strip's top row, else null. */
export function leadPartnerLabel(partner: Partner): string | null {
  return LEAD_TIER_LABELS[partner.tier] ?? null
}

/**
 * The partner strip in two rows of cards (DESIGN.md 7, Patička a pás partnerů): `lead` are the
 * generální and hlavní partners in the club's order (Obec Lichnov, Národní sportovní agentura,
 * EPO Gearmot), `rest` everyone else in list order.
 */
export function stripPartners(list: readonly Partner[] = partners): {
  lead: Partner[]
  rest: Partner[]
} {
  return {
    lead: list.filter((partner) => leadPartnerLabel(partner) !== null),
    rest: list.filter((partner) => leadPartnerLabel(partner) === null),
  }
}

/** The page that lists every partner itself (DESIGN.md 7, Partneři). */
export const PARTNERS_PATH = '/klub/partneri'

export type PartnerStripVariant = 'full' | 'compact'

/**
 * Which partner strip a page shows above the footer (DESIGN.md 7, Patička a pás partnerů): the
 * homepage the full grid, /klub/partneri none (it lists every partner itself), every other page
 * the compact strip with the generální and hlavní partners and „Všichni partneři".
 */
export function partnerStripVariant(pathname: string | null): PartnerStripVariant | null {
  const path = pathname?.replace(/\/+$/, '') || '/'
  if (path === PARTNERS_PATH) return null
  return path === '/' ? 'full' : 'compact'
}

/**
 * Columns of a logo grid with `count` cards, between `min` and `max`: a count that fits one row
 * stays in one row, otherwise the most columns that fill the last row, otherwise the most that
 * leave at least two cards in it. So no logo stands alone in the last row when the range allows it
 * (club decision, December 2026); a part row is centred.
 */
export function logoGridColumns(count: number, min: number, max: number): number {
  if (count <= max) return Math.max(count, min)
  for (let columns = max; columns >= min; columns--) {
    if (count % columns === 0) return columns
  }
  for (let columns = max; columns >= min; columns--) {
    if (count % columns !== 1) return columns
  }
  return max
}

export type PartnerGroup = { tier: PartnerTier; label: string; partners: Partner[] }

/** Partners by tier, generální first, in list order within a tier. Empty tiers are left out. */
export function partnersByTier(list: readonly Partner[] = partners): PartnerGroup[] {
  return (Object.keys(PARTNER_TIER_LABELS) as PartnerTier[]).flatMap((tier) => {
    const inTier = list.filter((partner) => partner.tier === tier)
    return inTier.length > 0 ? [{ tier, label: PARTNER_TIER_LABELS[tier], partners: inTier }] : []
  })
}
