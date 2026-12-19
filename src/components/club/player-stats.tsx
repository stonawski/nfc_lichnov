'use client'

import { ArrowUp, ChevronDown } from 'lucide-react'
import { useId, useMemo, useState } from 'react'

import { tableFrameClass } from '@/components/club/seasons-table'
import { Button } from '@/components/ui/button'
import { tabPanelProps } from '@/components/ui/tab-ids'
import { Tabs } from '@/components/ui/tabs'
import { type PlayerStat, type PlayerStatSort, rankPlayerStats } from '@/lib/club-view'
import { cx } from '@/lib/cx'

/** Rows shown before „Zobrazit všechny". */
const TOP = 25

const VIEWS: { id: PlayerStatSort; label: string }[] = [
  { id: 'goals', label: 'Nejvíce gólů' },
  { id: 'matches', label: 'Nejvíce zápasů' },
]

const headCell = 'py-3 type-eyebrow text-ink-500'
const numberCell = 'w-px px-2 py-3 text-right tabular-nums sm:px-3'

/**
 * The club's all-time player records (DESIGN.md v2, 7, Klubové stránky, Záznamy a statistiky): a
 * segment group switches between most goals and most matches, the table sits in the white framed
 * card. Every row comes from the server in `players`: switching and showing all rows sorts and
 * slices on the client, without a request. The first 25 rows are in the server HTML.
 */
export function PlayerStats({ players }: { players: PlayerStat[] }) {
  const id = useId()
  const [sort, setSort] = useState<PlayerStatSort>('goals')
  const [expanded, setExpanded] = useState(false)

  const ranked = useMemo(() => rankPlayerStats(players, sort), [players, sort])
  const rows = expanded ? ranked : ranked.slice(0, TOP)
  const rowsId = `${id}-rows`
  const toggleId = `${id}-toggle`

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
      <Tabs
        label="Řazení hráčů"
        idPrefix={id}
        items={VIEWS}
        value={sort}
        onChange={(next) => setSort(next as PlayerStatSort)}
      />

      <div {...tabPanelProps(id, sort)} className="mt-6 max-w-[760px]">
        <div className={tableFrameClass}>
          <table className="w-full border-collapse text-left type-small text-ink-900">
            <thead>
              <tr className="border-b border-sand-200">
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
                <tr key={player.id} className="border-b border-sand-200 last:border-b-0">
                  <td className="py-3 pr-2 pl-0 text-right font-extrabold text-ink-500 tabular-nums sm:pr-3">
                    {player.rank}.
                  </td>
                  <th scope="row" className="px-2 py-3 font-semibold text-brand-900 sm:px-3">
                    {player.name}
                  </th>
                  <td className={cx(numberCell, sort === 'goals' && 'font-extrabold')}>
                    {player.goals}
                  </td>
                  <td
                    className={cx(
                      numberCell,
                      'pr-0 sm:pr-0',
                      sort === 'matches' && 'font-extrabold',
                    )}
                  >
                    {player.matches}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {ranked.length > TOP && (
          <Button
            id={toggleId}
            variant="light"
            iconEnd={expanded ? ArrowUp : ChevronDown}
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
