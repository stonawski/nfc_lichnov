/**
 * Texts of /nabor. Training times come from `src/config/trainings.ts`, contact data from
 * `src/config/club.ts`. DESIGN.md v2, 11: calls to parents use „ty".
 */

import { club } from '@/config/club'
import { bindShortWords } from '@/lib/typography'

/** The club phone with no-break spaces: „604 277 488" never breaks inside the number. */
const phone = club.phone.replace(/ /g, String.fromCharCode(160))

/** Anchor of the recruitment form on /nabor; team pages link straight to it. */
export const RECRUITMENT_FORM_ID = 'prihlaska'
export const recruitmentFormHref = `/nabor#${RECRUITMENT_FORM_ID}`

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
    // Coaches' own contacts are not on the web (Čeká na ostatní): the club connects parents.
    title: 'Domluv se s trenérem',
    text: bindShortWords(
      `Zavolej na ${phone}, spojíme tě s trenérem. Poradí, jestli tým sedí, a řekne, jak to v týmu chodí.`,
    ),
  },
].map((step) => ({ ...step, title: bindShortWords(step.title) }))

/** Text of the contact panel in the „Tréninky" section of a youth team page. */
export const coachContactText = bindShortWords(
  'Zavolej nebo napiš klubu a domluvíme první trénink. Jména hráčů mládeže na webu neuvádíme, kdo za tým hraje, ví trenér.',
)

/** Empty staff list of a team page: the club stands in until the coaches are on the page. */
export const staffEmptyText = bindShortWords(
  'Trenéry tady brzy představíme. Do té doby tě s trenérem spojí klub.',
)

/** Dark panel at the end of /nabor. */
export const recruitmentCall = {
  title: 'Máš otázku?',
  accent: 'Ozvi se nám.',
  text: bindShortWords('Zavolej nebo napiš, rádi poradíme, kam dítě přivést.'),
}

export const youthPrivacyNote = bindShortWords(
  'Jména a soupisky dětí na webu nezveřejňujeme. Kdo za tým hraje, ví trenér.',
)
