import { ArrowDown, ArrowUp, Goal } from 'lucide-react'
import type { ReactNode } from 'react'

import { Chip } from '@/components/ui/chip'
import { cx } from '@/lib/cx'
import {
  type EventType,
  type MatchDetail,
  type MatchEventView,
  type Score,
  runningScores,
} from '@/lib/match-view'

/** Shown instead of a name that is hidden (youth) or missing. */
const ANONYMOUS = 'Hráč'

const EVENT_LABEL: Record<EventType, string> = {
  goal: 'Gól',
  yellow_card: 'Žlutá karta',
  red_card: 'Červená karta',
  rotation: 'Střídání',
}

/** Minute circle colours (DESIGN.md v2, 7, Detail zápasu). */
const CIRCLE: Record<EventType, string> = {
  goal: 'bg-brand-900 text-white',
  yellow_card: 'bg-card-yellow text-ink-900',
  red_card: 'bg-card-red text-white',
  rotation: 'bg-white text-brand-900 ring-1 ring-sand-200 ring-inset',
}

/** The 40 px minute circle on the line, with a 4 px card rim. */
function Minute({ minute, className }: { minute: string | null; className: string }) {
  return (
    <span
      className={cx(
        'relative z-1 flex size-10 shrink-0 items-center justify-center rounded-full leading-none font-extrabold tabular-nums outline-4 outline-card',
        minute && minute.length > 2 ? 'text-[0.75rem]' : 'text-[0.875rem]',
        className,
      )}
    >
      {minute ? (
        <>
          <span aria-hidden="true">{minute}&prime;</span>
          <span className="sr-only">{minute}. minuta: </span>
        </>
      ) : (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      )}
    </span>
  )
}

/** Small marker in front of the event type: the goal icon or an 8 × 12 px card. */
function Marker({ type }: { type: EventType }) {
  if (type === 'goal') return <Goal size={16} aria-hidden="true" className="shrink-0" />
  if (type === 'yellow_card' || type === 'red_card') {
    return (
      <span
        aria-hidden="true"
        className={cx(
          'h-3 w-2 shrink-0 rounded-[2px]',
          type === 'yellow_card' ? 'bg-card-yellow' : 'bg-card-red',
        )}
      />
    )
  }
  return null
}

type EventCardProps = {
  event: MatchEventView
  club: string | null
  align: 'left' | 'right'
  /** Score after this goal, home first; null for other events or an incomplete report. */
  score: Score | null
  /** A goal of our side: brand-50 card. */
  ours: boolean
}

function EventCard({ event, club, align, score, ours }: EventCardProps) {
  let people: ReactNode
  if (event.type === 'rotation') {
    people = (
      <>
        <span className="flex items-center gap-2 text-[1rem] leading-snug font-semibold text-ink-900">
          <ArrowUp size={16} aria-hidden="true" className="shrink-0 text-brand-600" />
          <span>
            <span className="sr-only">na hřiště: </span>
            {event.replacement ?? ANONYMOUS}
          </span>
        </span>
        <span className="flex items-center gap-2 type-meta text-ink-500">
          <ArrowDown size={16} aria-hidden="true" className="shrink-0" />
          <span>
            <span className="sr-only">z hřiště: </span>
            {event.player ?? ANONYMOUS}
          </span>
        </span>
      </>
    )
  } else {
    people = (
      <span className="text-[1rem] leading-snug font-semibold text-ink-900">
        {event.player ?? ANONYMOUS}
      </span>
    )
  }

  return (
    <span
      className={cx(
        'inline-flex max-w-full flex-col items-start gap-1 rounded-sm px-3 py-2 text-left ring-1',
        ours ? 'bg-brand-50 ring-brand-900/10' : 'bg-white ring-sand-200',
        align === 'right' && 'md:items-end md:text-right',
      )}
    >
      <span className="flex items-center gap-2 text-[0.875rem] leading-snug font-extrabold text-brand-900">
        <Marker type={event.type} />
        {EVENT_LABEL[event.type]}
        {score && (
          <>
            <span aria-hidden="true" className="font-semibold text-ink-500">
              ·
            </span>
            <span className="font-black tabular-nums">
              <span className="sr-only">, stav </span>
              {score.home}:{score.away}
            </span>
          </>
        )}
        <span className="sr-only">,</span>
      </span>
      {people}
      {club && <span className="type-meta text-ink-500 md:hidden">{club}</span>}
    </span>
  )
}

type EventItemProps = { event: MatchEventView; match: MatchDetail; score: Score | null }

function EventItem({ event, match, score }: EventItemProps) {
  const club =
    event.side === 'away' ? match.away.name : event.side === 'home' ? match.home.name : null
  // From 768 px home events sit left of the line, away events right of it.
  const home = event.side !== 'away'
  const ours = event.type === 'goal' && event.side === (match.isHome ? 'home' : 'away')

  return (
    <li className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 md:grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] md:gap-x-4">
      <Minute
        minute={event.minute}
        className={cx(CIRCLE[event.type], 'col-start-1 row-start-1 md:col-start-2')}
      />
      <span
        className={cx(
          'col-start-2 row-start-1 flex min-w-0',
          home ? 'md:col-start-1 md:justify-end' : 'md:col-start-3',
        )}
      >
        <EventCard
          event={event}
          club={club}
          align={home ? 'right' : 'left'}
          score={score}
          ours={ours}
        />
      </span>
    </li>
  )
}

/**
 * Průběh (DESIGN.md v2, 7, Detail zápasu): a sand-200 line in the middle (left on mobile), the
 * minute in a 40 px circle coloured by the event, the event in a small white card. A goal shows
 * the score after it (when the goals in the report add up to the final score), and our goals
 * sit in a brand-50 card. Home events left and away events right from 768 px. Ends with „90'"
 * and „Konec".
 */
export function MatchEvents({ match }: { match: MatchDetail }) {
  const scores = runningScores(match.events, match.score)

  return (
    <div>
      <p
        aria-hidden="true"
        className="mb-4 hidden grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] gap-x-4 md:grid"
      >
        <span className="text-right type-eyebrow text-ink-500">{match.home.name}</span>
        <span />
        <span className="type-eyebrow text-ink-500">{match.away.name}</span>
      </p>
      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute inset-y-5 left-5 w-px -translate-x-1/2 bg-sand-200 md:left-1/2"
        />
        <ol className="relative flex flex-col gap-3">
          {match.events.map((event) => (
            <EventItem
              key={event.key}
              event={event}
              match={match}
              score={scores.get(event.key) ?? null}
            />
          ))}
          <li className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 md:grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] md:gap-x-4">
            <span className="relative z-1 col-start-1 row-start-1 flex size-10 items-center justify-center rounded-full bg-brand-900 text-[0.875rem] leading-none font-extrabold text-white tabular-nums outline-4 outline-card md:col-start-2">
              <span aria-hidden="true">90&prime;</span>
            </span>
            <span className="col-start-2 row-start-1 md:col-start-3">
              <Chip>Konec</Chip>
            </span>
          </li>
        </ol>
      </div>
    </div>
  )
}
