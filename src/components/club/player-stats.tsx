'use client'

import { type KeyboardEvent, useId, useMemo, useRef, useState } from 'react'

import { Button } from '@/components/button'
import { filterOptionClass } from '@/components/filter-links'
import { type PlayerStat, type PlayerStatSort, rankPlayerStats } from '@/lib/club-view'
import { cx } from '@/lib/cx'

/** Rows shown before „Zobrazit všechny". */
const TOP = 25

const VIEWS: { sort: PlayerStatSort; label: string }[] = [
  { sort: 'goals', label: 'Nejvíce gólů' },
  { sort: 'matches', label: 'Nejvíce zápasů' },
]

const headCell = 'py-3 text-eyebrow text-ink/70'
const numberCell = 'w-px px-2 py-3 text-right tabular-nums sm:px-3'

/**
 * The club's all-time player records as two tabs, most goals and most matches. Every row comes
 * from the server in `players`: switching tabs and showing all rows sorts and slices on the
 * client, without a request. The first 25 rows are in the server HTML.
 */
export function PlayerStats({ players }: { players: PlayerStat[] }) {
  const id = useId()
  const [sort, setSort] = useState<PlayerStatSort>('goals')
  const [expanded, setExpanded] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  const ranked = useMemo(() => rankPlayerStats(players, sort), [players, sort])
  const rows = expanded ? ranked : ranked.slice(0, TOP)
  const tabId = (view: PlayerStatSort) => `${id}-tab-${view}`
  const panelId = `${id}-panel`
  const rowsId = `${id}-rows`
  const toggleId = `${id}-toggle`

  // Tabs pattern (WAI-ARIA APG): arrows, Home and End move between tabs and select them.
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = VIEWS.length - 1
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % VIEWS.length
        : event.key === 'ArrowLeft'
          ? (index + last) % VIEWS.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    setSort(VIEWS[next].sort)
    tabs.current[next]?.focus()
  }

  function onToggle() {
    setExpanded(!expanded)
    // After collapsing, the button moves up by hundreds of rows: bring it back into view.
    if (expanded) {
      requestAnimationFrame(() =>
        document.getElementById(toggleId)?.scrollIntoView({ block: 'center' }),
      )
    }
  }

  return (
    <>
      <div role="tablist" aria-label="Řazení hráčů" className="flex flex-wrap gap-x-6 gap-y-4">
        {VIEWS.map((view, index) => {
          const selected = view.sort === sort
          return (
            <button
              key={view.sort}
              ref={(element) => {
                tabs.current[index] = element
              }}
              type="button"
              role="tab"
              id={tabId(view.sort)}
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => setSort(view.sort)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={cx(filterOptionClass(selected), 'cursor-pointer')}
            >
              {view.label}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id={panelId} aria-labelledby={tabId(sort)} className="mt-6">
        <table className="w-full max-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className={cx(headCell, 'w-px pr-2 pl-0 text-right sm:pr-3')}>
                Pořadí
              </th>
              <th scope="col" className={cx(headCell, 'px-2 sm:px-3')}>
                Jméno
              </th>
              <th
                scope="col"
                aria-sort={sort === 'goals' ? 'descending' : undefined}
                className={cx(headCell, numberCell)}
              >
                Góly
              </th>
              <th
                scope="col"
                aria-sort={sort === 'matches' ? 'descending' : undefined}
                className={cx(headCell, numberCell, 'pr-0 sm:pr-0')}
              >
                Zápasy
              </th>
            </tr>
          </thead>
          <tbody id={rowsId}>
            {rows.map((player) => (
              <tr key={player.id} className="border-b border-line">
                <td className="py-3 pr-2 pl-0 text-right tabular-nums sm:pr-3">{player.rank}.</td>
                <th scope="row" className="px-2 py-3 font-normal sm:px-3">
                  {player.name}
                </th>
                <td className={cx(numberCell, sort === 'goals' && 'font-bold')}>{player.goals}</td>
                <td className={cx(numberCell, 'pr-0 sm:pr-0', sort === 'matches' && 'font-bold')}>
                  {player.matches}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {ranked.length > TOP && (
          <Button
            id={toggleId}
            variant="outline"
            aria-expanded={expanded}
            aria-controls={rowsId}
            onClick={onToggle}
            className="mt-6"
          >
            {expanded ? 'Zobrazit méně' : `Zobrazit všechny (${ranked.length})`}
          </Button>
        )}
      </div>
    </>
  )
}
