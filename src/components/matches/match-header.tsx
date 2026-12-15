import { Container } from '@/components/container'
import { ClubMark } from '@/components/matches/club-mark'
import { RESULT_LABEL, STATUS_LABEL, venueLabel } from '@/components/matches/match-row'
import { cx } from '@/lib/cx'
import { formatDateTime, formatTime } from '@/lib/kickoff'
import { type MatchClub, type MatchResult, type MatchView, roundLabel } from '@/lib/match-view'

/**
 * DESIGN.md score colours on forest: club green for a win (44px only), paper for a draw,
 * paper at 70 % for a loss.
 */
const SCORE_COLOR: Record<MatchResult, string> = {
  win: 'text-club-green',
  draw: 'text-paper',
  loss: 'text-paper/70',
}

function Club({ club }: { club: MatchClub }) {
  return (
    <span className="flex flex-col items-center gap-3 text-center md:gap-4">
      <ClubMark name={club.name} logo={club.logo} size={64} />
      <span className="text-[17px] leading-tight font-bold md:text-display-md">{club.name}</span>
    </span>
  )
}

/** Centre of the scoreboard: the score, or kickoff time and "doma/venku" before the match. */
function Centre({ match }: { match: MatchView }) {
  if (match.score) {
    return (
      <span
        className={cx(
          'text-[44px] leading-none font-black tracking-[-0.02em] tabular-nums',
          match.result ? SCORE_COLOR[match.result] : 'text-paper',
        )}
      >
        {match.score.home}:{match.score.away}
        {match.result && <span className="sr-only">, {RESULT_LABEL[match.result]}, </span>}
      </span>
    )
  }

  // Time and venue are in the date line too; the heading itself reads "home vs away".
  return (
    <>
      <span className="sr-only"> vs </span>
      {match.status === 'scheduled' ? (
        <span aria-hidden="true" className="flex flex-col items-center gap-2">
          <span className="text-[44px] leading-none font-black tracking-[-0.02em] text-paper tabular-nums">
            {formatTime(match.kickoff)}
          </span>
          <span className="text-small font-bold text-[#7FD6A3]">{venueLabel(match)}</span>
        </span>
      ) : (
        // On forest, paper at 80 % stands in for the rows' ink at 70 %.
        <span
          aria-hidden="true"
          className={cx(
            'text-small text-paper/80',
            match.status !== 'awaiting-report' && 'font-bold',
          )}
        >
          {STATUS_LABEL[match.status]}
        </span>
      )}
    </>
  )
}

/** Forest panel: competition and round, kickoff, both clubs and the score. */
export function MatchHeader({ match }: { match: MatchView }) {
  const label = [match.team.name, match.competition, roundLabel(match.round)]
    .filter(Boolean)
    .join(' · ')
  const dateTime = formatDateTime(match.kickoff)
  const extras = [
    match.halftime && `Poločas ${match.halftime.home}:${match.halftime.away}`,
    match.penalties && `Penalty ${match.penalties.home}:${match.penalties.away}`,
  ].filter(Boolean)

  return (
    <header className="border-b border-forest-2 bg-forest text-paper">
      <Container className="flex flex-col items-center py-10 text-center md:py-16">
        <p className="flex items-center gap-2 text-eyebrow leading-normal text-paper/80">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-[50%]"
            style={{ backgroundColor: match.team.color }}
          />
          {label}
        </p>
        <p className="mt-3 text-small text-paper/80">
          <time dateTime={match.kickoff.toISOString()}>
            {dateTime.charAt(0).toLocaleUpperCase('cs') + dateTime.slice(1)}
          </time>
        </p>

        <h1 className="mt-8 grid w-full max-w-[880px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-3 md:mt-10 md:gap-x-10">
          <Club club={match.home} />
          <span className="flex min-w-[96px] flex-col items-center pt-2">
            <Centre match={match} />
          </span>
          <Club club={match.away} />
        </h1>

        {!match.score && match.status !== 'scheduled' && (
          <p className="sr-only">{STATUS_LABEL[match.status]}</p>
        )}

        {extras.length > 0 && (
          <p className="mt-6 text-small text-paper/80 tabular-nums md:mt-8">{extras.join(' · ')}</p>
        )}
      </Container>
    </header>
  )
}
