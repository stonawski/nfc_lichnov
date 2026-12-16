import Link from 'next/link'

import { TeamChip } from '@/components/matches/team-chip'
import { formatShortDate, formatTime } from '@/lib/kickoff'
import {
  type MatchResult,
  type MatchStatus,
  type MatchView,
  type Scorer,
  opponentOf,
  roundLabel,
} from '@/lib/match-view'

export const RESULT_LABEL: Record<MatchResult, string> = {
  win: 'výhra',
  draw: 'remíza',
  loss: 'prohra',
}

/**
 * DESIGN.md score colours on forest: club green for a win (44px only), paper for a draw,
 * paper at 70 % for a loss.
 */
export const SCORE_COLOR: Record<MatchResult, string> = {
  win: 'text-club-green',
  draw: 'text-paper',
  loss: 'text-paper/70',
}

/** Shown instead of a score or kickoff time. */
export const STATUS_LABEL: Record<Exclude<MatchStatus, 'scheduled'>, string> = {
  played: 'odehráno',
  'awaiting-report': 'čeká na zápis',
  unknown: 'neuvedeno',
}

/** "Petr Novák 2, Jan Svoboda" */
export function formatScorers(scorers: Scorer[]): string {
  return scorers.map(({ name, goals }) => (goals > 1 ? `${name} ${goals}` : name)).join(', ')
}

export function venueLabel(match: Pick<MatchView, 'isHome'>): string {
  return match.isHome ? 'doma' : 'venku'
}

/** Score (Figtree 900) for played matches, kickoff time for scheduled ones. */
function Outcome({ match }: { match: MatchView }) {
  if (match.score) {
    return (
      <span className="text-[28px] leading-none font-black tracking-[-0.02em] text-forest tabular-nums">
        {match.score.home}:{match.score.away}
        {match.result && <span className="sr-only">, {RESULT_LABEL[match.result]}</span>}
      </span>
    )
  }
  if (match.status === 'scheduled') {
    return (
      <span className="text-[22px] leading-none font-bold text-forest tabular-nums">
        <span className="sr-only">výkop </span>
        {formatTime(match.kickoff)}
      </span>
    )
  }
  // Kicked off more than a day ago without a closed report: never show the time as upcoming.
  if (match.status === 'awaiting-report') {
    return <span className="text-small text-ink/70">{STATUS_LABEL[match.status]}</span>
  }
  // Přípravky play without a recorded score; other states are not documented by FAČR.
  return <span className="text-small font-bold text-ink/70">{STATUS_LABEL[match.status]}</span>
}

type MatchRowProps = {
  match: MatchView
  /** Short date above the score or time; off when the list is grouped by day. */
  showDate?: boolean
}

/**
 * DESIGN.md section 6 (Řádek zápasu): 64px row with score or time (96px), team chip (180px),
 * opponent with our scorers, "doma/venku" with a 3px club-green bar, and the round on the right
 * (title = full competition name). Stacked on mobile. The whole row links to the match.
 */
export function MatchRow({ match, showDate = true }: MatchRowProps) {
  const opponent = opponentOf(match)
  const venue = venueLabel(match)
  const round = roundLabel(match.round)

  return (
    <li className="border-b border-line">
      <Link
        href={`/zapasy/${match.id}`}
        className="-mx-3 grid min-h-16 grid-cols-[80px_minmax(0,1fr)] items-start gap-x-4 px-3 py-3 hover:bg-paper-2 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-brand md:grid-cols-[96px_180px_minmax(0,1fr)_96px_72px] md:items-center md:gap-x-6 md:py-2"
      >
        <span className="flex flex-col items-start gap-1">
          {showDate && (
            <span className="text-small leading-none text-ink/70 tabular-nums">
              {formatShortDate(match.kickoff)}
            </span>
          )}
          <Outcome match={match} />
          {match.penalties && (
            <span className="text-small leading-none text-ink/70 tabular-nums">
              pen. {match.penalties.home}:{match.penalties.away}
            </span>
          )}
        </span>

        <span className="hidden md:block">
          <TeamChip team={match.team} />
        </span>

        <span className="flex min-w-0 flex-col items-start gap-1">
          <TeamChip team={match.team} className="mb-1 md:hidden" />
          <span className="font-semibold text-ink">{opponent.name}</span>
          {match.scorers.length > 0 && (
            <span className="text-small text-ink/70">Góly: {formatScorers(match.scorers)}</span>
          )}
          <span className="text-small text-ink/70 md:hidden" title={match.competition}>
            {round ? `${venue} · ${round}` : venue}
          </span>
        </span>

        <span className="hidden md:block">
          <span className="border-l-[3px] border-club-green pl-2 text-small font-bold text-green-deep">
            {venue}
          </span>
        </span>

        <span
          className="hidden text-right text-small text-ink/70 tabular-nums md:block"
          title={match.competition}
        >
          {round}
        </span>
      </Link>
    </li>
  )
}
