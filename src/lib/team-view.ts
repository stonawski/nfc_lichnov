/**
 * Team page facts from data the page already has (standings, recent results). Pure functions,
 * unit tested.
 */

import type { MatchResult, MatchStatus } from '@/lib/match-view'
import { plural } from '@/lib/plural'

export type FormLetter = 'V' | 'R' | 'P'

/** One match of the form: the letter, and whether a penalty shoot-out decided it („V pen."). */
export type FormEntry = { letter: FormLetter; penalties: boolean }

const LETTER: Record<MatchResult, FormLetter> = { win: 'V', draw: 'R', loss: 'P' }

type FormMatch = { status: MatchStatus; result: MatchResult | null; onPenalties: boolean }

/**
 * The team's form, oldest first so it reads left to right. Only played matches with a result
 * count (CLAUDE.md: přípravky never have one), so matches awaiting their report are skipped. A
 * draw decided on penalties is V or P with the penalty note, as the federation's table counts
 * it. `recent` is newest first, like `getPastMatches`.
 */
export function teamForm(recent: readonly FormMatch[], limit = 5): FormEntry[] {
  return recent
    .filter((match) => match.status === 'played' && match.result !== null)
    .slice(0, limit)
    .map((match) => ({ letter: LETTER[match.result as MatchResult], penalties: match.onPenalties }))
    .reverse()
}

/** The short note under a form circle and in its key. */
export const PENALTY_NOTE = 'pen.'

/** The words of one form circle for screen readers: „výhra", „prohra na penalty". */
export function formEntryLabel({ letter, penalties }: FormEntry): string {
  return penalties ? `${FORM_LABEL[letter]} na penalty` : FORM_LABEL[letter]
}

/** The word of each form letter, in the order of the key under the circles. */
export const FORM_LABEL: Readonly<Record<FormLetter, string>> = {
  V: 'výhra',
  R: 'remíza',
  P: 'prohra',
}

/**
 * The first line of the form key under the circles: „Poslední zápas", „Poslední 3 zápasy",
 * „Posledních 5 zápasů", each followed by „, zleva nejstarší".
 */
export function formCaption(count: number): string {
  if (count === 1) return 'Poslední zápas'
  const span = count <= 4 ? `Poslední ${count} zápasy` : `Posledních ${count} zápasů`
  return `${span}, zleva nejstarší`
}

type RecordRow = {
  wins: number | null
  draws: number | null
  losses: number | null
}

/** "8 / 2 / 3" (wins, draws, losses), or null when FAČR left one of them out. */
export function teamRecord({ wins, draws, losses }: RecordRow): string | null {
  if (wins === null || draws === null || losses === null) return null
  return `${wins} / ${draws} / ${losses}`
}

/** "24 bodů", or null without points. */
export function pointsLabel(points: number | null): string | null {
  return points === null ? null : plural(points, ['bod', 'body', 'bodů'])
}
