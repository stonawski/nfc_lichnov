'use client'

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react'
import { useId } from 'react'

import { IconButton } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { useRail } from '@/components/ui/use-rail'
import { SEASON_OUTCOME_LABELS, type SeasonTurn } from '@/lib/club-view'
import { cx } from '@/lib/cx'

/**
 * One promotion or relegation: card with a sand-200 border, radius xl (lg below 640 px), a 4 px
 * stripe on top (brand-500 for a promotion, sand-200 for a relegation; the chip says which), the
 * season as h3, the competition before and after, and the final place, score and points.
 */
function TurnCard({ turn }: { turn: SeasonTurn }) {
  const promotion = turn.outcome === 'promotion'
  return (
    // `relative` keeps the sr-only spans inside the scrolling row; without it they widen the page.
    <article className="relative flex h-full w-72 flex-col overflow-hidden rounded-lg border border-sand-200 bg-card sm:w-80 sm:rounded-xl">
      <span
        aria-hidden="true"
        className={cx('h-1 shrink-0', promotion ? 'bg-brand-500' : 'bg-sand-200')}
      />
      <div className="flex flex-1 flex-col p-6">
        <Chip variant={promotion ? 'light' : 'status'} className="self-start">
          {promotion ? (
            <ArrowUp size={16} aria-hidden="true" />
          ) : (
            <ArrowDown size={16} aria-hidden="true" />
          )}
          {SEASON_OUTCOME_LABELS[turn.outcome]}
        </Chip>
        <h3 className="mt-4 type-h3 text-brand-900 tabular-nums">{turn.season}</h3>

        <p className="mt-6 type-eyebrow text-ink-500">Změna soutěže</p>
        <p className="mt-2 font-bold text-brand-900">
          <span className="sr-only">Ze soutěže </span>
          {turn.competition}
        </p>
        <span aria-hidden="true" className="my-2 block h-0.5 w-8 rounded-full bg-brand-500" />
        <p className="font-bold text-brand-900">
          <span className="sr-only">do soutěže </span>
          {turn.nextCompetition ?? 'neuvedeno'}
        </p>

        <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-sand-200 pt-4">
          {[
            { label: 'Místo', value: turn.position === null ? 'neuvedeno' : `${turn.position}.` },
            { label: 'Skóre', value: turn.score },
            { label: 'Body', value: turn.points },
          ].map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse gap-1">
              <dt className="type-eyebrow text-ink-500">{fact.label}</dt>
              <dd className="font-extrabold text-brand-900 tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  )
}

/**
 * „Postupy a sestupy": every change of competition of the men's team as a horizontal row of
 * cards, oldest first (DESIGN.md v2, 6.1). It scrolls by touch, mouse drag and the 44 px arrows
 * (hidden when every card fits); the row itself takes focus, so the arrow keys scroll it. Below
 * 1024 px it runs from screen edge to screen edge; the right edge fades while more cards follow.
 */
export function SeasonTurns({ turns }: { turns: SeasonTurn[] }) {
  const trackId = useId()
  const { trackRef, edges, page, trackProps } = useRail<HTMLDivElement>()

  return (
    <div className="min-w-0">
      {!edges.fits && (
        <div className="mb-4 flex justify-end gap-2">
          <IconButton
            label="Starší sezóny"
            icon={ChevronLeft}
            aria-controls={trackId}
            disabled={edges.start}
            onClick={() => page(-1)}
          />
          <IconButton
            label="Novější sezóny"
            icon={ChevronRight}
            aria-controls={trackId}
            disabled={edges.end}
            onClick={() => page(1)}
          />
        </div>
      )}

      <div
        id={trackId}
        ref={trackRef}
        role="region"
        aria-label="Postupy a sestupy mužů, od nejstarších"
        tabIndex={0}
        {...trackProps}
        className={cx(
          'scrollbar-none cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain select-none',
          // Below 1024 px from screen edge to screen edge (Container padding).
          '-mx-5 scroll-px-5 px-5 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0',
          !edges.end && !edges.fits && 'scroll-fade-x',
        )}
      >
        <ol className="flex w-max gap-4">
          {turns.map((turn) => (
            <li key={turn.ordinal} className="shrink-0 snap-start">
              <TurnCard turn={turn} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
