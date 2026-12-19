/**
 * Texts of /kontakt. Contact data itself (address, e-mail, phone, IČO) comes from
 * `src/config/club.ts`.
 */

import type { ExploreLink } from '@/components/club/explore-card'
import { club, clubEmailHref } from '@/config/club'
import { bindShortWords } from '@/lib/typography'

export const contactLead = bindShortWords(
  'Napište, zavolejte, nebo se zastavte na hřišti v Lichnově.',
)

/** Anchor of the form section on /kontakt. */
export const CONTACT_FORM_ID = 'napiste-nam'

/** Query parameter that starts the message of the contact form: /kontakt?tema=spoluprace. */
export const CONTACT_TOPIC_PARAM = 'tema'

/**
 * Topics a link can bring to the contact form: the first lines of the message (the visitor
 * writes on under them) and the subject of the e-mail alternative.
 */
const contactTopics = {
  spoluprace: {
    subject: `Spolupráce s ${club.shortName}`,
    message: `Dobrý den,\nrádi bychom ${club.shortName} podpořili jako partner.\n\n`,
  },
} as const

export type ContactTopic = keyof typeof contactTopics

/** The contact form on /kontakt, its message already started for `topic`. */
export function contactFormHref(topic?: ContactTopic): string {
  const query = topic ? `?${CONTACT_TOPIC_PARAM}=${topic}` : ''
  return `/kontakt${query}#${CONTACT_FORM_ID}`
}

/** The start of the message for a `tema` value from the URL; null for anything unknown. */
export function contactTopicMessage(value: string | null | undefined): string | null {
  if (!value || !Object.hasOwn(contactTopics, value)) return null
  return contactTopics[value as ContactTopic].message
}

/** A `mailto:` link to the club with the topic's subject. */
export function contactTopicMailto(topic: ContactTopic): string {
  return `${clubEmailHref}?subject=${encodeURIComponent(contactTopics[topic].subject)}`
}

/** „Kam se obrátit": pages that answer the common questions, and the way to a partnership. */
export const contactRoutesLead = bindShortWords(
  'Tréninky a nábor dětí mají vlastní stránky, spolupráci s klubem domluvíme přes formulář.',
)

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
    // To the form above with the message started, not back to /klub/partneri (that page sends
    // partners here).
    href: contactFormHref('spoluprace'),
    eyebrow: 'Spolupráce',
    title: 'Partnerství',
    text: bindShortWords('Chcete klub podpořit? Napište nám pár řádků o sobě, rádi se domluvíme.'),
  },
]

/** Dark panel for visitors and away fans. */
export const visitCall = {
  title: 'Domácí zápasy hrajeme',
  accent: 'v Lichnově.',
  text: bindShortWords('Den a čas výkopu každého zápasu najdete v programu zápasů.'),
}
