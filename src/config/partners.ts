/**
 * Club partners in display order, grouped by tier. Logos live in `public/sponsors/`; width and
 * height are the file's own pixel size. Partners without a logo file are shown by name. Only
 * URLs confirmed by the club are listed.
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
    logo: { src: '/sponsors/hummel.webp', width: 249, height: 202 },
  },
  {
    name: 'Rožnovská travní semena s.r.o.',
    tier: 'partner',
    logo: { src: '/sponsors/roznov.webp', width: 203, height: 199 },
  },
  {
    // The logo reads "Dům Krmiva Zahrada, Tomáš Střalka".
    name: 'Tomáš Strálka (Moragro)',
    tier: 'partner',
    logo: { src: '/sponsors/stralka.webp', width: 1600, height: 400 },
  },
  {
    // public/sponsors/stihl.webp also exists; it is unused (and carries a converter watermark).
    name: 'Agrocar Stihl',
    tier: 'partner',
    logo: { src: '/sponsors/agrocar.webp', width: 200, height: 150 },
  },
  {
    name: 'ZD Javorník a.s.',
    tier: 'partner',
    logo: { src: '/sponsors/zd_javornik.webp', width: 1280, height: 429 },
  },
  { name: 'Allianz', tier: 'supporter' },
  {
    // The logo reads "Allianz | Ing. Jiří Holub".
    name: 'Ing. Jiří Holub',
    tier: 'supporter',
    logo: { src: '/sponsors/holub.webp', width: 1600, height: 400 },
  },
  {
    name: 'Kamenictví Oczadly',
    tier: 'supporter',
    logo: { src: '/sponsors/oczadly.webp', width: 1217, height: 600 },
  },
  {
    name: 'Klempířství a pokrývačství Zdeněk Matúš',
    tier: 'supporter',
    logo: { src: '/sponsors/matus.webp', width: 1200, height: 600 },
  },
  { name: 'Japstav Morava s.r.o.', tier: 'supporter' },
]
