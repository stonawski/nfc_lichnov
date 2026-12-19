/**
 * Training times by `teams.slug`. Supabase has no training data, so this config is the source.
 * Times are Prague wall clock.
 *
 * Ověřit s klubem: the slots below are the autumn schedule from Daniel's site. A winter or spring
 * schedule goes in with `validFrom` (and `note` for a different place, such as a gym); once every
 * team has its current slot, `trainingsNotice` can go.
 */

import { clubMapUrl } from '@/config/club'
import { bindShortWords } from '@/lib/typography'

export type Weekday = 'po' | 'út' | 'st' | 'čt' | 'pá' | 'so' | 'ne'

export type Training = {
  days: readonly Weekday[]
  /** "16:30" */
  from: string
  /** "18:30" */
  to: string
  place: string
  /** Map of the place; null when there is none. */
  mapUrl: string | null
  /** First day the slot applies, ISO date "2027-03-01" (a new schedule after the winter). */
  validFrom?: string
  /** One sentence for this team only, such as „V zimě trénujeme v tělocvičně ZŠ Lichnov." */
  note?: string
}

const PITCH = { place: 'Hřiště Lichnov', mapUrl: clubMapUrl } as const

export const trainings: Record<string, Training> = {
  muzi: { days: ['út', 'čt'], from: '16:30', to: '18:30', ...PITCH },
  dorost: { days: ['út', 'čt'], from: '16:30', to: '18:30', ...PITCH },
  'starsi-zaci': { days: ['út', 'pá'], from: '16:30', to: '18:30', ...PITCH },
  'starsi-pripravka': { days: ['po', 'st'], from: '16:30', to: '18:00', ...PITCH },
  'mladsi-pripravka': { days: ['po', 'st'], from: '16:30', to: '18:00', ...PITCH },
  predpripravka: { days: ['po', 'st'], from: '16:00', to: '17:00', ...PITCH },
}

/**
 * Shown once under every detailed training list (team page, /nabor) while the config holds only
 * the autumn schedule. Ověřit s klubem.
 */
export const trainingsNotice = bindShortWords(
  'V zimě se čas a místo tréninků mohou měnit. Před prvním tréninkem se nám ozvi.',
)

const DAY_NAMES: Record<Weekday, string> = {
  po: 'pondělí',
  út: 'úterý',
  st: 'středa',
  čt: 'čtvrtek',
  pá: 'pátek',
  so: 'sobota',
  ne: 'neděle',
}

/** "pondělí, středa a pátek" */
function joinDays(days: readonly Weekday[]): string {
  const names = days.map((day) => DAY_NAMES[day])
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} a ${names.at(-1)}` : names[0]
}

const NBSP = String.fromCharCode(160)

/** "2027-03-01" → "1. 3. 2027" with no-break spaces; null for anything else. */
export function formatValidFrom(isoDate: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return null
  const [, year, month, day] = match
  return [`${Number(day)}.`, `${Number(month)}.`, year].join(NBSP)
}

export type TrainingParts = {
  /** "Úterý a čtvrtek" */
  days: string
  /** "út a čt" */
  shortDays: string
  /** "16:30–18:30" */
  time: string
  place: string
  mapUrl: string | null
  /** "Platí od 1. 3. 2027." and the team's note, or null when the slot has neither. */
  remark: string | null
}

/** The pieces of a team's training slot for cards and tiles, or null for a team without one. */
export function trainingParts(teamSlug: string): TrainingParts | null {
  const training = trainings[teamSlug]
  return training ? slotParts(training) : null
}

/** The pieces of one training slot, or null for a slot without days. */
export function slotParts(training: Training): TrainingParts | null {
  if (training.days.length === 0) return null
  const days = joinDays(training.days)
  const short = training.days
  const validFrom = training.validFrom ? formatValidFrom(training.validFrom) : null
  const remark = [
    validFrom && `Platí od ${validFrom}.`,
    training.note && bindShortWords(training.note),
  ]
    .filter(Boolean)
    .join(' ')
  return {
    days: `${days.charAt(0).toLocaleUpperCase('cs')}${days.slice(1)}`,
    shortDays: short.length > 1 ? `${short.slice(0, -1).join(', ')} a ${short.at(-1)}` : short[0],
    time: `${training.from}–${training.to}`,
    place: training.place,
    mapUrl: training.mapUrl,
    remark: remark || null,
  }
}

/** "Úterý a čtvrtek 16:30–18:30, Hřiště Lichnov", or null for a team without trainings. */
export function trainingLabel(teamSlug: string): string | null {
  const parts = trainingParts(teamSlug)
  return parts && `${parts.days} ${parts.time}, ${parts.place}`
}
