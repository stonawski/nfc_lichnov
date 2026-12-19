/**
 * Texts of the forms on /kontakt (vykání) and /nabor (tykání rodičům, DESIGN.md v2, 11). Field
 * error messages live with the validation in `src/lib/forms/schema.ts`.
 */

import { privacyLink } from '@/config/navigation'
import type { FormStatus } from '@/lib/forms/state'
import { bindShortWords } from '@/lib/typography'

type ProblemStatus = Exclude<FormStatus, 'idle' | 'invalid' | 'sent'>

export type FormTexts = {
  eyebrow: string
  title: string
  accent: string
  lead: string
  submit: string
  /** Heading and sentence that replace the form once it is sent (DESIGN.md v2, 7, Formuláře). */
  success: { title: string; text: string }
  /** Link that brings an empty form back after a successful send. */
  again: string
  /** First sentence of the error notice; the fallback contact follows it. */
  problems: Record<ProblemStatus, string>
  /**
   * The way out in the error notice and in the no-script note: `call` stands before the club
   * phone, `write` between the phone and the club e-mail.
   */
  fallback: { call: string; write: string }
  /** Line under the form, followed by the link to the privacy page. */
  privacy: string
}

export const contactFormTexts: FormTexts = {
  eyebrow: 'Formulář',
  title: 'Napište',
  accent: 'nám.',
  lead: bindShortWords('Zpráva přijde přímo klubu. Odpovíme na e-mail, který uvedete.'),
  submit: 'Odeslat zprávu',
  success: {
    title: 'Díky, ozveme se.',
    text: bindShortWords('Zprávu máme. Odpovíme na e-mail, který jste uvedli.'),
  },
  again: 'Napsat další zprávu',
  problems: {
    unavailable: bindShortWords('Formulář teď nejde odeslat. Text zprávy zůstal ve formuláři.'),
    failed: bindShortWords('Zprávu se nepodařilo odeslat. Zkuste to prosím za chvíli znovu.'),
    blocked: bindShortWords('Formulář se nepodařilo odeslat. Zkuste ho prosím odeslat znovu.'),
    limited: bindShortWords(
      'Z vašeho připojení teď přišlo víc zpráv za sebou. Zkuste to prosím za pár minut.',
    ),
  },
  fallback: { call: 'Zavolejte nám na', write: 'nebo napište na' },
  privacy: bindShortWords('Údaje z formuláře použijeme jen k odpovědi na vaši zprávu.'),
}

export const recruitmentFormTexts: FormTexts = {
  eyebrow: 'Přihláška',
  title: 'Přihlas dítě',
  accent: 'na trénink.',
  lead: bindShortWords(
    'Vyplň pár údajů a ozveme se ti, kdy a kam dítě přivést. Stačí rok narození, přesné datum nechceme.',
  ),
  submit: 'Odeslat přihlášku',
  success: {
    title: 'Díky, ozveme se.',
    text: bindShortWords(
      'Přihlášku máme. Ozveme se ti na e-mail nebo telefon a domluvíme první trénink.',
    ),
  },
  again: 'Přihlásit další dítě',
  problems: {
    unavailable: bindShortWords(
      'Přihlášku teď nejde odeslat. Vyplněné údaje zůstaly ve formuláři.',
    ),
    failed: bindShortWords('Přihlášku se nepodařilo odeslat. Zkus to prosím za chvíli znovu.'),
    blocked: bindShortWords('Přihlášku se nepodařilo odeslat. Zkus ji prosím odeslat znovu.'),
    limited: bindShortWords(
      'Z tvého připojení teď přišlo víc přihlášek za sebou. Zkus to prosím za pár minut.',
    ),
  },
  fallback: { call: 'Zavolej nám na', write: 'nebo napiš na' },
  privacy: bindShortWords('Údaje z přihlášky použijeme jen k domluvě tréninku.'),
}

/** Text of the link to the privacy page under both forms. */
export const privacyLinkText = 'Jak chráníme osobní údaje'
export const PRIVACY_PATH = privacyLink.href
