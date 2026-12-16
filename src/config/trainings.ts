/**
 * Training times by `teams.slug`. Supabase has no training data, so this config is the source.
 * Times are Prague wall clock.
 */

export type Weekday = 'po' | 'út' | 'st' | 'čt' | 'pá' | 'so' | 'ne'

export type Training = {
  days: readonly Weekday[]
  /** "16:30" */
  from: string
  /** "18:30" */
  to: string
  place: string
}

const PITCH = 'Hřiště Lichnov'

export const trainings: Record<string, Training> = {
  muzi: { days: ['út', 'čt'], from: '16:30', to: '18:30', place: PITCH },
  dorost: { days: ['út', 'čt'], from: '16:30', to: '18:30', place: PITCH },
  'starsi-zaci': { days: ['út', 'pá'], from: '16:30', to: '18:30', place: PITCH },
  'starsi-pripravka': { days: ['po', 'st'], from: '16:30', to: '18:00', place: PITCH },
  'mladsi-pripravka': { days: ['po', 'st'], from: '16:30', to: '18:00', place: PITCH },
  predpripravka: { days: ['po', 'st'], from: '16:00', to: '17:00', place: PITCH },
}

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

/** "Úterý a čtvrtek 16:30–18:30, Hřiště Lichnov", or null for a team without trainings. */
export function trainingLabel(teamSlug: string): string | null {
  const training = trainings[teamSlug]
  if (!training || training.days.length === 0) return null
  const days = joinDays(training.days)
  return `${days.charAt(0).toLocaleUpperCase('cs')}${days.slice(1)} ${training.from}–${training.to}, ${training.place}`
}
