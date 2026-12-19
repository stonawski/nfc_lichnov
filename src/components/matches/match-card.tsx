import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

import {
  STATUS_LABEL,
  formatScorers,
  penaltiesText,
  venueLabel,
} from '@/components/matches/match-text'
import { ResultChip } from '@/components/matches/result-chip'
import { Chip } from '@/components/ui/chip'
import { CrestTile } from '@/components/ui/crest'
import { TeamDot } from '@/components/ui/team-dot'
import { cx } from '@/lib/cx'
import { formatShortDate, formatTime } from '@/lib/kickoff'
import { type MatchClub, type MatchView, roundLabel } from '@/lib/match-view'

/** Crest tile over the club name (16 px / 800); a long name wraps, it is never cut. */
function Club({ club }: { club: MatchClub }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-3 text-center">
      <CrestTile name={club.name} src={club.logo} />
      <span className="text-[1rem] leading-[1.25] font-extrabold tracking-[-0.02em] text-balance break-words text-brand-900">
        {club.name}
      </span>
    </span>
  )
}

/**
 * Between the clubs (DESIGN.md v2, 7, Stavy zápasu): the score of a played match with the outcome
 * chip under it, the kickoff box of a scheduled one, or a status chip. Přípravky never get a
 * score or an outcome, only „odehráno".
 */
function Centre({ match }: { match: MatchView }) {
  if (match.score) {
    return (
      <span className="flex flex-col items-center gap-1">
        <span className="type-score whitespace-nowrap text-brand-900 tabular-nums">
          {match.score.home}:{match.score.away}
        </span>
        {match.penalties && (
          <span className="type-meta text-ink-500 tabular-nums">
            {penaltiesText(match.penalties)}
          </span>
        )}
        {match.result && (
          <ResultChip result={match.result} onPenalties={match.onPenalties} className="mt-1" />
        )}
      </span>
    )
  }

  if (match.status === 'scheduled') {
    return (
      <span className="flex min-w-19 flex-col items-center gap-1 rounded-lg bg-brand-50 px-3 py-2 ring-1 ring-brand-900/10 ring-inset">
        <time
          dateTime={match.kickoff.toISOString()}
          className="text-[1rem] leading-none font-black text-brand-900 tabular-nums"
        >
          <span className="sr-only">výkop </span>
          {formatTime(match.kickoff)}
        </time>
        <span aria-hidden="true" className="type-eyebrow text-brand-600">
          Výkop
        </span>
      </span>
    )
  }

  // Kicked off more than a day ago without a closed report, an undocumented state, or a played
  // přípravka match: a chip, never a time that looks upcoming and never a score.
  return (
    <Chip
      variant={match.status === 'played' ? 'light' : 'status'}
      className="max-w-28 justify-center text-center"
    >
      {STATUS_LABEL[match.status]}
    </Chip>
  )
}

type MatchCardProps = {
  match: MatchView
  /** Short date in the card header; off when the list is grouped by day. */
  showDate?: boolean
  className?: string
}

/**
 * Card of a match list (DESIGN.md v2, 7, Karta zápasu): the whole card links to the match. Team
 * dot and name with the date and venue at the top, both clubs with the score, kickoff box or
 * status chip between them, our scorers (Muži only), and competition, round and pitch under a
 * line.
 */
export function MatchCard({ match, showDate = true, className }: MatchCardProps) {
  const details = [match.competition, roundLabel(match.round), match.pitch].filter(Boolean)
  const when = [showDate && formatShortDate(match.kickoff), venueLabel(match)].filter(Boolean)

  return (
    <Link
      href={`/zapasy/${match.id}`}
      className={cx(
        'group flex h-full flex-col rounded-lg border border-sand-200 bg-card p-5 sm:rounded-xl md:p-6',
        'hover:bg-white hover:shadow-soft motion-safe:transition-[background-color,box-shadow,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
        className,
      )}
    >
      <span className="flex items-start justify-between gap-4">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-2 text-[0.875rem] leading-[1.4] font-bold text-brand-900">
            <TeamDot slug={match.team.slug} />
            {match.team.name}
          </span>
          <span className="type-small text-ink-500 tabular-nums">{when.join(' · ')}</span>
        </span>
        <ChevronRight
          size={20}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-ink-500 group-hover:text-brand-600 motion-safe:transition-[color,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5"
        />
      </span>

      <span className="my-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3">
        <Club club={match.home} />
        <span className="flex min-h-11 items-center justify-center">
          <span className="sr-only"> vs </span>
          <Centre match={match} />
        </span>
        <Club club={match.away} />
      </span>

      {match.scorers.length > 0 && (
        <span className="-mt-2 mb-4 type-small text-ink-500">
          Góly: {formatScorers(match.scorers)}
        </span>
      )}

      {details.length > 0 && (
        <span className="mt-auto border-t border-sand-200 pt-4 type-small text-ink-500">
          {details.join(' · ')}
        </span>
      )}
    </Link>
  )
}
