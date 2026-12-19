import { RESULT_LABEL } from '@/components/matches/match-text'
import { chipBaseClass } from '@/components/ui/chip'
import { cx } from '@/lib/cx'
import type { MatchResult } from '@/lib/match-view'

/*
 * Outcome of a played match from our side (DESIGN.md v2, 7, Karta zápasu): „Výhra", „Remíza",
 * „Prohra". The word carries the meaning; the colours follow the form circles of the team page
 * and only ever appear on played matches of teams that record scores (never přípravky, whose
 * `result` is always null).
 */

const LIGHT: Record<MatchResult, string> = {
  win: 'bg-brand-600 text-white ring-transparent',
  draw: 'bg-white text-brand-900 ring-sand-200',
  loss: 'bg-sand-100 text-ink-500 ring-transparent',
}

const DARK: Record<MatchResult, string> = {
  win: 'bg-mint text-brand-900 ring-transparent',
  draw: 'bg-white text-brand-900 ring-transparent',
  loss: 'bg-white/10 text-white ring-white/16',
}

type ResultChipProps = {
  result: MatchResult
  /**
   * A draw decided by a shoot-out (`MatchView.onPenalties`). The visible „pen. 4:3" line above
   * the chip is the note; screen readers hear „výhra na penalty".
   */
  onPenalties?: boolean
  onDark?: boolean
  className?: string
}

/** Put it right after the score: screen readers then hear „2:1, výhra". */
export function ResultChip({
  result,
  onPenalties = false,
  onDark = false,
  className,
}: ResultChipProps) {
  return (
    <span className={cx(chipBaseClass, (onDark ? DARK : LIGHT)[result], className)}>
      <span className="sr-only">, </span>
      {RESULT_LABEL[result]}
      {onPenalties && <span className="sr-only"> na penalty</span>}
    </span>
  )
}
