import type { ReactNode } from 'react'

import { CardIcon, GoalIcon, SubstitutionIcon } from '@/components/icons'
import { cx } from '@/lib/cx'
import type { MatchDetail, MatchEventView } from '@/lib/match-view'

/** Shown instead of a name that is hidden (youth) or missing. */
const ANONYMOUS = 'Hráč'

type Line = { icon: ReactNode; label: string; name: string; strong?: boolean }

function eventLines(event: MatchEventView): Line[] {
  switch (event.type) {
    case 'goal':
      return [
        {
          icon: <GoalIcon size={18} />,
          label: 'Gól',
          name: event.player ?? ANONYMOUS,
          strong: true,
        },
      ]
    case 'yellow_card':
      return [
        {
          icon: <CardIcon color="yellow" size={18} />,
          label: 'Žlutá karta',
          name: event.player ?? ANONYMOUS,
        },
      ]
    case 'red_card':
      return [
        {
          icon: <CardIcon color="red" size={18} />,
          label: 'Červená karta',
          name: event.player ?? ANONYMOUS,
        },
      ]
    case 'rotation':
      return [
        {
          icon: <SubstitutionIcon direction="on" size={18} />,
          label: 'Střídání, na hřiště',
          name: event.replacement ?? ANONYMOUS,
        },
        {
          icon: <SubstitutionIcon direction="off" size={18} />,
          label: 'z hřiště',
          name: event.player ?? ANONYMOUS,
        },
      ]
  }
}

function EventItem({ event, match }: { event: MatchEventView; match: MatchDetail }) {
  const club =
    event.side === 'away' ? match.away.name : event.side === 'home' ? match.home.name : null
  // Desktop: home events in the left column, mirrored so the icon sits next to the minute.
  const left = event.side !== 'away'

  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-3 border-b border-line py-3 md:grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)] md:items-center md:gap-x-4">
      <span className="pt-px font-bold text-forest tabular-nums md:col-start-2 md:row-start-1 md:text-center">
        {event.minute && (
          <>
            <span aria-hidden="true">{event.minute}&prime;</span>
            <span className="sr-only">{event.minute}. minuta</span>
          </>
        )}
      </span>
      <span
        className={cx(
          'flex min-w-0 flex-col gap-1',
          left ? 'md:col-start-1 md:row-start-1 md:items-end md:text-right' : 'md:col-start-3',
        )}
      >
        {eventLines(event).map((line) => (
          <span
            key={line.label}
            className={cx('flex items-center gap-2.5', left && 'md:flex-row-reverse')}
          >
            <span className="shrink-0 text-ink">{line.icon}</span>
            <span className={cx(line.strong && 'font-semibold')}>
              <span className="sr-only">{line.label}: </span>
              {line.name}
            </span>
          </span>
        ))}
        {club && <span className="text-small text-ink/70 md:hidden">{club}</span>}
      </span>
    </li>
  )
}

/** Průběh: events in match order. Home left and away right on desktop, one column on mobile. */
export function MatchEvents({ match }: { match: MatchDetail }) {
  return (
    <>
      <p aria-hidden="true" className="mb-3 hidden grid-cols-[1fr_4.5rem_1fr] gap-x-4 md:grid">
        <span className="text-right text-eyebrow text-ink/70">{match.home.name}</span>
        <span />
        <span className="text-eyebrow text-ink/70">{match.away.name}</span>
      </p>
      <ol className="border-t border-line">
        {match.events.map((event) => (
          <EventItem key={event.key} event={event} match={match} />
        ))}
      </ol>
    </>
  )
}
