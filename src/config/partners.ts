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
    logo: { src: '/sponsors/epogm.webp', width: 447, height: 447 },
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
    logo: { src: '/sponsors/agrocar.webp', width: 200, height: 150 },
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

export type PartnerGroup = { tier: PartnerTier; label: string; partners: Partner[] }

/** Partners by tier, generální first, in list order within a tier. Empty tiers are left out. */
export function partnersByTier(list: readonly Partner[] = partners): PartnerGroup[] {
  return (Object.keys(PARTNER_TIER_LABELS) as PartnerTier[]).flatMap((tier) => {
    const inTier = list.filter((partner) => partner.tier === tier)
    return inTier.length > 0 ? [{ tier, label: PARTNER_TIER_LABELS[tier], partners: inTier }] : []
  })
}
