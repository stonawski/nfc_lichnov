import { recruitmentTeam } from '@/config/recruitment'
import type { ContactData, RecruitmentData } from '@/lib/forms/schema'

/** One plain-text e-mail to the club. `replyTo` lets the club answer the sender directly. */
export type FormMail = {
  subject: string
  text: string
  replyTo: string
}

const REPLY_NOTE = 'Odpovědí na tento e-mail napíšete přímo odesílateli.'

export function contactMail(data: ContactData): FormMail {
  return {
    subject: `Zpráva z webu: ${data.name}`,
    replyTo: data.email,
    text: [
      'Nová zpráva z kontaktního formuláře na webu NFC Lichnov.',
      '',
      `Jméno: ${data.name}`,
      `E-mail: ${data.email}`,
      `Telefon: ${data.phone || 'neuvedeno'}`,
      '',
      'Zpráva:',
      data.message,
      '',
      '--',
      REPLY_NOTE,
    ].join('\n'),
  }
}

export function recruitmentMail(data: RecruitmentData): FormMail {
  const team = recruitmentTeam(data.team)?.name
  return {
    subject: `Nábor z webu: ${data.childName} (${data.birthYear}), ${team ?? 'tým neuveden'}`,
    replyTo: data.email,
    text: [
      'Nová přihláška z náborového formuláře na webu NFC Lichnov.',
      '',
      `Dítě: ${data.childName}`,
      `Rok narození: ${data.birthYear}`,
      `Tým: ${team ?? 'rodič neví, poraďte'}`,
      '',
      `Rodič: ${data.parentName}`,
      `E-mail: ${data.email}`,
      `Telefon: ${data.phone}`,
      '',
      'Poznámka:',
      data.note || 'bez poznámky',
      '',
      '--',
      REPLY_NOTE,
    ].join('\n'),
  }
}
