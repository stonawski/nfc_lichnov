/**
 * Team page facts from data the page already has (standings, recent results). Pure functions,
 * unit tested.
 */

import type { MatchResult, MatchStatus } from '@/lib/match-view'
import { plural } from '@/lib/plural'

export type FormLetter = 'V' | 'R' | 'P'

const LETTER: Record<MatchResult, FormLetter> = { win: 'V', draw: 'R', loss: 'P' }

/**
 * The team's form as V / R / P, oldest first so it reads left to right. Only played matches
 * with a result count (CLAUDE.md: přípravky never have one), so matches awaiting their report are
 * skipped. `recent` is newest first, like `getPastMatches`.
 */
export function teamForm(
  recent: readonly { status: MatchStatus; result: MatchResult | null }[],
  limit = 5,
): FormLetter[] {
  return recent
    .filter((match) => match.status === 'played' && match.result !== null)
    .slice(0, limit)
    .map((match) => LETTER[match.result as MatchResult])
    .reverse()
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
