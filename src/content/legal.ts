/**
 * Texts of /ochrana-osobnich-udaju: the privacy information of the club, including the cookies
 * section the footer links to. Plain language, vykání (DESIGN.md v2, 11). Written for the launch
 * in December 2026 and marked „ověřit s klubem": the club has to have it checked before launch
 * (STATE, Čeká na ostatní).
 *
 * Keep it true to the code. When a form field, a processor, a cookie or anything loaded from
 * another service changes, change this file too. The form fields are typed records, so a new
 * field does not compile until it is described here.
 */

import { club, clubEmailHref, clubPhoneHref } from '@/config/club'
import { COOKIES_SECTION_ID } from '@/config/navigation'
import {
  CONTACT_FIELDS,
  type ContactField,
  RECRUITMENT_FIELDS,
  type RecruitmentField,
} from '@/lib/forms/fields'
import { FORM_RATE_LIMIT } from '@/lib/forms/spam'
import { bindShortWords } from '@/lib/typography'

export type LegalLink = { href: string; label: string; external?: boolean }
/** A run of text or a link inside it. */
export type Inline = string | LegalLink

export type LegalBlock =
  | { kind: 'text'; parts: readonly Inline[] }
  | { kind: 'list'; items: readonly (readonly Inline[])[] }
  | { kind: 'facts'; rows: readonly { term: string; value: Inline }[] }

export type LegalSection = { id: string; title: string; blocks: readonly LegalBlock[] }

/** Also keeps „čl. 6", „odst. 1" and „písm. f)" of the GDPR references on one line. */
function bind(part: Inline): Inline {
  if (typeof part !== 'string') return part
  return bindShortWords(part).replace(/(čl\.|odst\.|písm\.) /g, '$1 ')
}

function text(...parts: Inline[]): LegalBlock {
  return { kind: 'text', parts: parts.map(bind) }
}

function list(...items: (string | Inline[])[]): LegalBlock {
  return {
    kind: 'list',
    items: items.map((item) => (typeof item === 'string' ? [item] : item).map(bind)),
  }
}

const email: LegalLink = { href: clubEmailHref, label: club.email }
const phone: LegalLink = { href: clubPhoneHref, label: club.phone }
const contactPage: LegalLink = { href: '/kontakt', label: 'Kontakt' }
const recruitmentPage: LegalLink = { href: '/nabor', label: 'Nábor' }
const authority: LegalLink = {
  href: 'https://uoou.gov.cz/',
  label: 'uoou.gov.cz',
  external: true,
}

/** „Lichnov 286, 742 75 Lichnov", the postcode kept on one line. */
const seat = `${club.address.street}, ${club.address.zip.replace(' ', ' ')} ${club.address.city}`

/** Minutes the form rate limit looks back (src/lib/forms/spam.ts). */
const RATE_WINDOW_MINUTES = FORM_RATE_LIMIT.windowMs / 60_000

/** Date of the last change of this text, shown at the end of the page. */
export const PRIVACY_UPDATED = '19. 12. 2026'

/** What the contact form on /kontakt collects, per field (src/lib/forms/fields.ts). */
export const contactFormData: Record<ContactField, string> = {
  name: 'jméno',
  email: 'e-mail',
  phone: 'telefon (nepovinný)',
  message: 'text zprávy',
}

/** What the recruitment form on /nabor collects, per field. Only the year of birth, never the date. */
export const recruitmentFormData: Record<RecruitmentField, string> = {
  childName: 'jméno a příjmení dítěte',
  birthYear: 'rok narození dítěte (jen rok, ne celé datum)',
  team: 'tým, do kterého by dítě chodilo',
  parentName: 'jméno a příjmení rodiče',
  email: 'e-mail rodiče',
  phone: 'telefon rodiče',
  note: 'poznámka (nepovinná)',
}

export const privacyHero = {
  eyebrow: 'Vaše údaje',
  title: 'Ochrana',
  accent: 'osobních údajů.',
  lead: bindShortWords(
    'Jak NFC Lichnov zachází s údaji z formulářů, s fotkami ze zápasů a s údaji hráčů. Bez sledování a bez reklamních cookies.',
  ),
}

/** Three tiles under the hero. The page picks an icon per key. */
export const privacySummary = {
  forms: {
    label: 'Formuláře',
    value: bindShortWords('Zpráva přijde e-mailem klubu. Web ji neukládá.'),
  },
  youth: {
    label: 'Mládež',
    value: bindShortWords('Jména dětí na webu neukazujeme.'),
  },
  cookies: {
    label: 'Cookies',
    value: bindShortWords('Jen pro přihlášení správců webu. Žádné sledování.'),
  },
} as const

const sections: LegalSection[] = [
  {
    id: 'spravce',
    title: 'Kdo vaše údaje spravuje',
    blocks: [
      text(
        `Správcem osobních údajů je spolek ${club.legalName} Klub nemá pověřence pro ochranu osobních údajů, s každou otázkou se proto obracejte přímo na klub.`,
      ),
      {
        kind: 'facts',
        rows: [
          { term: 'Spolek', value: club.legalName },
          { term: 'IČO', value: club.ico },
          { term: 'Sídlo', value: seat },
          { term: 'E-mail', value: email },
          { term: 'Telefon', value: phone },
        ],
      },
    ],
  },
  {
    id: 'formulare',
    title: 'Kontaktní formulář a přihláška do náboru',
    blocks: [
      text(
        'Formuláře na stránkách ',
        contactPage,
        ' a ',
        recruitmentPage,
        ' pošlou vyplněné údaje jedním e-mailem do schránky klubu. Web ani databáze klubu je neukládají.',
      ),
      text('Kontaktní formulář sbírá:'),
      list(...CONTACT_FIELDS.map((field) => contactFormData[field])),
      text(
        'Použijeme je jen k odpovědi na vaši zprávu. Právním základem je náš oprávněný zájem odpovědět na dotaz, který jste nám poslali (čl. 6 odst. 1 písm. f) GDPR).',
      ),
      text('Přihláška do náboru sbírá:'),
      list(...RECRUITMENT_FIELDS.map((field) => recruitmentFormData[field])),
      text(
        'Použijeme je k domluvě prvního tréninku. Právním základem je jednání o vstupu dítěte do klubu, o které jste sami požádali (čl. 6 odst. 1 písm. b) GDPR).',
      ),
      text(
        `E-mail doručuje služba Resend (viz Kdo s údaji pracuje). Proti spamu formulář hlídá dobu vyplnění a skryté pole. Aby z jednoho připojení nepřišlo příliš mnoho zpráv, počítá server odeslání za posledních ${RATE_WINDOW_MINUTES} minut podle IP adresy. Tu drží jen ve své paměti, nikam ji nezapisuje a do e-mailu ji nepřidává. Formuláře neukládají žádné cookies.`,
      ),
    ],
  },
  {
    id: 'fotografie',
    title: 'Fotky ze zápasů a akcí',
    blocks: [
      text(
        'V galerii a u článků klub zveřejňuje fotky ze zápasů, tréninků a klubových akcí, aby ukázal, co se v klubu děje. U dospělých na veřejných zápasech a akcích je právním základem oprávněný zájem klubu informovat o své činnosti (čl. 6 odst. 1 písm. f) GDPR).',
      ),
      // ověřit s klubem: how the club collects the parents' consent.
      text(
        'Fotky dětí zveřejňujeme v souladu se souhlasem, který klub získává od rodičů. Bez souhlasu nezveřejňujeme detailní záběry obličejů dětí. K fotkám dětí web nikdy nepřidává jména.',
      ),
      text(
        'Nechcete být na fotce, nebo tam nechcete mít své dítě? Napište na ',
        email,
        ' a fotku bez zbytečného odkladu odstraníme nebo upravíme.',
      ),
    ],
  },
  {
    id: 'hraci',
    title: 'Zápasy, sestavy a hráči',
    blocks: [
      text(
        'Výsledky, rozpisy, tabulky, sestavy a střelce přebírá web jednou denně z veřejné databáze Fotbalové asociace České republiky (FAČR), kde je zveřejňuje svaz. Právním základem je oprávněný zájem klubu informovat o svých zápasech (čl. 6 odst. 1 písm. f) GDPR).',
      ),
      text(
        'Jména hráčů ukazujeme jen u mužů. U mládeže stojí místo jména „Hráč", a to u střelců, karet i v sestavách obou týmů. Data narození hráčů web nezobrazuje.',
      ),
      text(
        'U hráčů mužů web ukazuje také fotku, číslo dresu, pozici a statistiky (zápasy, góly, karty). Nechcete, aby je web ukazoval? Napište na ',
        email,
        '. Vaši námitku posoudíme a údaje skryjeme, pokud je klub nepotřebuje z vážného důvodu.',
      ),
    ],
  },
  {
    id: 'administrace',
    title: 'Přihlášení do administrace',
    blocks: [
      text(
        'Články a galerie spravují pověření členové klubu v administraci webu. Jejich přihlašovací e-mail a přihlášení spravuje služba Supabase. Návštěvníci webu se nepřihlašují a žádný účet nemají.',
      ),
    ],
  },
  {
    id: 'prijemci',
    title: 'Kdo s údaji pracuje',
    blocks: [
      text(
        'Údaje neprodáváme a nikomu je nepředáváme k jeho vlastním účelům. Pro provoz webu klub využívá tyto zpracovatele:',
      ),
      // ověřit s klubem: hosting on Vercel from the launch (LAUNCH.md).
      list(
        'Resend: doručení e-mailů z formulářů do schránky klubu.',
        'Vercel: provoz (hosting) webu. Při každé návštěvě zpracuje technické údaje, jako je IP adresa, prohlížeč a požadovaná stránka, aby web fungoval a byl chráněný proti útokům.',
        'Supabase: databáze s obsahem webu a přihlášení správců.',
        'Cloudflare: úložiště fotek z galerie a článků.',
        'poskytovatel e-mailové schránky klubu: uložení přijatých zpráv a přihlášek.',
      ),
      // ověřit s klubem: the processors' terms (DPA) at launch.
      text(
        'Resend, Vercel, Supabase a Cloudflare jsou firmy z USA. Předání údajů mimo Evropskou unii se řídí standardními smluvními doložkami Evropské komise nebo rámcem pro ochranu údajů mezi EU a USA (Data Privacy Framework), podle smluvních podmínek každé služby.',
      ),
    ],
  },
  {
    id: 'doba-uchovani',
    title: 'Jak dlouho údaje držíme',
    blocks: [
      // ověřit s klubem: both retention periods of the form e-mails.
      list(
        'Zprávy z kontaktního formuláře: po dobu vyřízení, potom nejdéle jeden rok v e-mailové schránce klubu.',
        'Přihlášky do náboru: do domluvy prvního tréninku. Když dítě do klubu nastoupí, údaje přejdou do běžné evidence členů. Jinak přihlášku smažeme nejpozději na konci sezóny.',
        `IP adresa pro ochranu formulářů: jen v paměti serveru, počítají se odeslání za posledních ${RATE_WINDOW_MINUTES} minut.`,
        'Technické záznamy hostingu: jen krátce, podle nastavení poskytovatele.',
        'Fotky: dokud je klub nesmaže nebo dokud nepožádáte o jejich odstranění.',
        'Výsledky, sestavy a statistiky: trvale jako součást historie klubu.',
      ),
    ],
  },
  {
    id: 'prava',
    title: 'Vaše práva',
    blocks: [
      text('Máte právo:'),
      list(
        'vědět, jaké údaje o vás klub má, a dostat jejich kopii,',
        'nechat nepřesné údaje opravit,',
        'nechat údaje smazat, když už je klub nepotřebuje,',
        'omezit jejich zpracování,',
        'vznést námitku proti zpracování na základě oprávněného zájmu, třeba proti zveřejnění fotky,',
        'dostat údaje, které jste nám dali, ve strojově čitelné podobě,',
        'kdykoli odvolat souhlas, pokud jste ho dali, třeba se zveřejněním fotek dítěte.',
      ),
      text('Stačí napsat na ', email, '. Odpovíme nejpozději do jednoho měsíce.'),
      text(
        'Když nebudete spokojeni s tím, jak s údaji zacházíme, můžete podat stížnost u Úřadu pro ochranu osobních údajů (Pplk. Sochora 27, 170 00 Praha 7, ',
        authority,
        ').',
      ),
    ],
  },
  {
    id: COOKIES_SECTION_ID,
    title: 'Cookies',
    blocks: [
      text(
        'Web používá jen technicky nezbytné cookies. Návštěvníkům veřejných stránek žádné cookies neukládá.',
      ),
      text(
        'Cookies vznikají jen po přihlášení do administrace. Udržují přihlášení správců webu (služba Supabase) a po odhlášení nebo vypršení přihlášení zmizí.',
      ),
      text(
        'Editor článků a galerií v administraci si navíc průběžně odkládá rozepsané a ještě neuložené změny do úložiště prohlížeče (sessionStorage), aby o ně správce nepřišel, když se stránka nečekaně zavře. Zůstávají jen v prohlížeči správce, v tom panelu, kde píše, a smažou se po uložení, po zahození nebo se zavřením panelu. Na veřejných stránkách web nic do prohlížeče neukládá.',
      ),
      text(
        'Nepoužíváme analytické, reklamní ani jiné sledovací cookies a nevkládáme cizí měřicí skripty. Proto web nemá lištu se souhlasem s cookies.',
      ),
      text(
        'Videa v článcích se ze služby YouTube nebo Vimeo načtou až po kliknutí na „Přehrát video". YouTube běží v režimu rozšířené ochrany soukromí (youtube-nocookie.com), Vimeo s vypnutým sledováním. Po spuštění videa ale služba může ve vašem prohlížeči ukládat vlastní údaje podle svých pravidel.',
      ),
      text(
        'Odkazy na Facebook, Instagram, TikTok, Mapy.cz a e-shop vedou na jiné weby. Ty mají vlastní pravidla pro cookies.',
      ),
    ],
  },
  {
    id: 'zmeny',
    title: 'Změny',
    blocks: [
      text(
        `Tyto informace upravíme, když se změní formuláře, služby nebo způsob práce s údaji. Poslední úprava ${PRIVACY_UPDATED}.`,
      ),
    ],
  },
]

/** The sections in page order; the titles also make the contents list. */
export const privacySections: readonly LegalSection[] = sections.map((section) => ({
  ...section,
  title: bindShortWords(section.title),
}))
