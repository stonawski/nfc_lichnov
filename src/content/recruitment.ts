/**
 * Texts of /nabor. Training times come from `src/config/trainings.ts`, contact data from
 * `src/config/club.ts`. DESIGN.md v2, 11: calls to parents use „ty".
 */

import { bindShortWords } from '@/lib/typography'

// ověřit s klubem: the same sentences as the recruitment panel on the home page.
export const recruitmentLead = bindShortWords(
  'Děti bereme od 5 let a trénujeme přímo v Lichnově. První trénink je zdarma na zkoušku.',
)

/** „Jak začít", three steps. */
export const recruitmentSteps: readonly { title: string; text: string }[] = [
  {
    title: 'Vyber tým',
    text: bindShortWords(
      'Týmy jsou podle věku, od předpřípravky po dorost. Kdy který trénuje, najdeš níže.',
    ),
  },
  {
    // ověřit s klubem
    title: 'Přijď na trénink',
    text: bindShortWords('První trénink je zdarma na zkoušku. Stačí se ozvat a přijít na hřiště.'),
  },
  {
    title: 'Domluv se s trenérem',
    text: bindShortWords(
      'Trenér poradí, jestli tým sedí, a řekne, jak to v týmu chodí. Kontakt je na stránce týmu.',
    ),
  },
].map((step) => ({ ...step, title: bindShortWords(step.title) }))

/** Dark panel at the end of /nabor. */
export const recruitmentCall = {
  title: 'Máš otázku?',
  accent: 'Ozvi se nám.',
  text: bindShortWords('Zavolej nebo napiš, rádi poradíme, kam dítě přivést.'),
}

export const youthPrivacyNote = bindShortWords(
  'Jména a soupisky dětí na webu nezveřejňujeme. Kdo za tým hraje, ví trenér.',
)
