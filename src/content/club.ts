/**
 * Club texts for /klub, /klub/historie, /klub/statistiky and /klub/partneri. They rarely change, so they live in
 * code and are not editable in the admin.
 *
 * Source: the old site nfclichnov.wbs.cz, pages „O klubu", „Historie klubu" and „Minuty pravdy"
 * (migration/parsed/pages.json of the previous project), in the club's own wording. Only typos,
 * spacing and Czech typography are fixed. Every string goes through `bindShortWords`, so a
 * one-letter preposition never ends a line; dates use no-break spaces.
 */

import { bindShortWords } from '@/lib/typography'

export type ClubMilestone = {
  /** Year shown on the left of the timeline. Only years the old site gives. */
  year: number
  title: string
  paragraphs: string[]
}

/** Page leads (PageHeader). The H1 of /klub already says „Fotbal v Lichnově od roku 1963." */
export const clubLeads = {
  // ověřit s klubem
  about: bindShortWords('Šest týmů, jedno hřiště, jedna parta.'),
  // ověřit s klubem
  history: bindShortWords(
    'Od TJ Sokol Lichnov po dnešní klub: milníky, rekordy a vzpomínky na šedesát let fotbalu.',
  ),
  // ověřit s klubem
  stats: bindShortWords(
    'Rekordy hráčů, góly a zápasy všech hráčů, postupy, sestupy a každý ročník mužů od roku 1964.',
  ),
  // ověřit s klubem
  partners: bindShortWords('Děkujeme všem, kdo lichnovský fotbal podporují.'),
}

/** /klub/historie hero facts: years from the milestones below. */
export const historyFacts: readonly { value: number; label: string }[] = [
  { value: 1963, label: 'založení' },
  { value: 1994, label: 'vznik NFC' },
  { value: 1999, label: 'travnaté hřiště' },
  { value: 2006, label: 'přípravka' },
]

/** Signpost cards at the end of /klub (ExploreCard). */
export const clubExplore = [
  {
    href: '/klub/historie',
    eyebrow: 'Od roku 1963',
    title: 'Historie klubu',
    text: bindShortWords(
      'Od TJ Sokol Lichnov přes vznik NFC po travnaté hřiště, ročníky mužů a rekordy hráčů.',
    ),
  },
  {
    href: '/galerie',
    eyebrow: 'Fotogalerie',
    title: 'Klub v obrazech',
    text: bindShortWords('Fotky ze zápasů, turnajů a akcí klubu.'),
  },
  {
    href: '/klub/partneri',
    eyebrow: 'Kdo nás podporuje',
    title: 'Partneři',
    text: bindShortWords('Obec, firmy a lidé, díky kterým se v Lichnově hraje fotbal.'),
  },
  {
    href: '/kontakt',
    eyebrow: 'Spojení na klub',
    title: 'Kontakt',
    text: bindShortWords('Adresa hřiště, e-mail, telefon a sociální sítě klubu.'),
  },
] as const

/** /klub intro. */
export const clubIntro: readonly string[] = [
  // ověřit s klubem: old site, „Historie klubu".
  'Fotbalový klub byl založen na podzim roku 1963 pod názvem TJ Sokol Lichnov.',
  // Old site, „Historie klubu". The full name Nord Fotbal Club Lichnov is written in the club
  // crest (confirmed by the club).
  'Fotbalový oddíl NFC Lichnov (Nord Fotbal Club Lichnov) vznikl na ustavující valné hromadě 3.\u00a03.\u00a01994 a je přímým pokračovatelem fotbalového oddílu TJ Sokol Lichnov.',
  // ověřit s klubem: today's teams and league, colours from the old site, „O klubu".
  'Dnes je NFC Lichnov zapsaný spolek. Mládež hraje od předpřípravky po dorost, muži hrají Okresní přebor Nový Jičín. Klubové barvy jsou zelená, modrá a bílá.',
].map(bindShortWords)

// ověřit s klubem: old site, „O klubu" (also on Daniel's site).
export const clubColours = 'Zelená, modrá, bílá'

/** /klub/historie timeline, oldest first. Every year is dated in the old site's text. */
export const clubMilestones: readonly ClubMilestone[] = [
  {
    // ověřit s klubem: date from the old site, „O klubu" („Rok založení: 27. října 1963").
    year: 1963,
    title: 'Založení klubu',
    paragraphs: ['Fotbalový klub byl založen 27.\u00a0října 1963 pod názvem TJ Sokol Lichnov.'],
  },
  {
    // ověřit s klubem: old site, „Historie klubu".
    year: 1994,
    title: 'Vzniká NFC Lichnov',
    paragraphs: [
      'Fotbalový oddíl NFC Lichnov vznikl na ustavující valné hromadě 3.\u00a03.\u00a01994. Dne 21.\u00a03.\u00a01994 byl registrován u Ministerstva vnitra jako občanské sdružení. Je přímým pokračovatelem fotbalového oddílu TJ Sokol Lichnov.',
    ],
  },
  {
    // ověřit s klubem: old site, „Historie klubu".
    year: 1999,
    title: 'Travnaté hřiště',
    paragraphs: [
      'Dne 30.\u00a07.\u00a01999 bylo po zhruba dvouleté rekonstrukci a modernizaci škvárového hřiště slavnostně otevřeno hřiště s travnatým povrchem a moderním systémem zavlažování, včetně nádrže na vodu o objemu 28\u00a0m³. Přibylo nové oplocení, zpevněné příjezdové plochy, parkoviště a nové dřeviny.',
    ],
  },
  {
    // ověřit s klubem: old site, „Historie klubu". The end in 2008 is the last Krajský přebor
    // season in „Minuty pravdy" (club_seasons).
    year: 1999,
    title: 'Krajský přebor',
    paragraphs: [
      'Od roku 1999 hrálo družstvo mužů nejvyšší soutěž řízenou Moravskoslezským krajským fotbalovým svazem v Ostravě: Krajský přebor, dříve tzv. Župní přebor. Vydrželo v ní až do roku 2008.',
    ],
  },
  {
    // ověřit s klubem: old site, „Historie klubu".
    year: 2000,
    title: 'Rekonstrukce zázemí',
    paragraphs: ['V březnu 2000 proběhla plynofikace topení a rekonstrukce sociálního zařízení.'],
  },
  {
    // ověřit s klubem: old site, „Historie klubu".
    year: 2005,
    title: '139 registrovaných členů',
    paragraphs: [
      'Podle výkazu statistických údajů ČSTV k 31.\u00a012.\u00a02005 měl klub 139 registrovaných členů: 91 mužů, 9 žen, 21 dorostenců, 13 žáků a 5 žaček.',
    ],
  },
  {
    // ověřit s klubem: old site, „Historie klubu".
    year: 2006,
    title: 'Založení přípravky',
    paragraphs: [
      'Na jaře 2006 byl založen oddíl benjamínků, tzv. přípravka, která byla ihned zařazena do okresní soutěže této kategorie.',
    ],
  },
].map((milestone) => ({
  ...milestone,
  title: bindShortWords(milestone.title),
  paragraphs: milestone.paragraphs.map(bindShortWords),
}))

/** Notes under the „Minuty pravdy" table. */
export const seasonNotes = {
  // ověřit s klubem: old site, „Minuty pravdy" („nebyly dokončeny kvůli pandemii Covid 19").
  covid: bindShortWords('Ročníky 2019/20 a 2020/21 nebyly dokončeny kvůli pandemii covidu-19.'),
}

/** Dark panel at the end of /klub/statistiky, back to the club's story. */
export const historyCall = {
  // ověřit s klubem
  title: 'Za každým číslem',
  accent: 'je příběh.',
  // ověřit s klubem
  text: bindShortWords(
    'Jak se z TJ Sokol Lichnov stal NFC Lichnov a kdy přišlo travnaté hřiště, najdete v historii klubu.',
  ),
}

/** Dark panel at the end of /klub/historie; the page adds the club e-mail as a mailto link. */
export const memoriesCall = {
  // ověřit s klubem
  title: 'Máte staré fotky',
  accent: 'nebo vzpomínky?',
  before: bindShortWords('Pošlete je na'),
  after: '.',
}

/** Dark panel at the end of /klub/partneri. */
export const supportCall = {
  // ověřit s klubem
  title: 'Chcete podpořit',
  accent: 'klub?',
  // ověřit s klubem
  text: bindShortWords('Rádi s vámi domluvíme spolupráci na míru.'),
}
