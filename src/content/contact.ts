/**
 * Texts of /kontakt. Contact data itself (address, e-mail, phone, IČO) comes from
 * `src/config/club.ts`.
 */

import type { ExploreLink } from '@/components/club/explore-card'
import { bindShortWords } from '@/lib/typography'

export const contactLead = bindShortWords(
  'Napište, zavolejte, nebo se zastavte na hřišti v Lichnově.',
)

/** „Kam se obrátit": pages that answer the common questions. */
export const contactRoutes: readonly ExploreLink[] = [
  {
    href: '/tymy',
    eyebrow: 'Hráči a tréninky',
    title: 'Týmy a trenéři',
    text: bindShortWords('Tréninky a realizační tým najdete na stránce každého týmu.'),
  },
  {
    href: '/nabor',
    eyebrow: 'Pro rodiče',
    title: 'Nábor dětí',
    text: bindShortWords('Kdy trénujeme a jak přivést dítě na první trénink.'),
  },
  {
    href: '/klub/partneri',
    eyebrow: 'Spolupráce',
    title: 'Partneři',
    text: bindShortWords('Chcete klub podpořit? Rádi se domluvíme.'),
  },
]

/** Dark panel for visitors and away fans. */
export const visitCall = {
  title: 'Domácí zápasy hrajeme',
  accent: 'v Lichnově.',
  text: bindShortWords('Den a čas výkopu každého zápasu najdete v programu zápasů.'),
}
