'use client'

import { ArrowUp, ChevronDown } from 'lucide-react'
import { useDeferredValue, useId, useMemo, useState } from 'react'

import { tableFrameClass } from '@/components/club/seasons-table'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { EmptyState } from '@/components/ui/data-state'
import { SearchField } from '@/components/ui/field'
import { FilterButton } from '@/components/ui/filter'
import { tabPanelProps } from '@/components/ui/tab-ids'
import { Tabs } from '@/components/ui/tabs'
import {
  filterPlayerStats,
  type PlayerStat,
  type PlayerStatSort,
  rankPlayerStats,
} from '@/lib/club-view'
import { cx } from '@/lib/cx'
import { plural, type PluralForms } from '@/lib/plural'

/** Rows shown before „Zobrazit všechny". */
const TOP = 25

const PLAYER_FORMS: PluralForms = ['hráč', 'hráči', 'hráčů']

const VIEWS: { id: PlayerStatSort; label: string }[] = [
  { id: 'goals', label: 'Nejvíce gólů' },
  { id: 'matches', label: 'Nejvíce zápasů' },
]

const headCell = 'py-3 type-eyebrow text-ink-500'
const numberCell = 'w-px px-2 py-3 text-right tabular-nums sm:px-3'

/**
 * The club's all-time player records (DESIGN.md v2, 7, Klubové stránky, Záznamy a statistiky): a
 * segment group switches between most goals and most matches, a search field finds a player by
 * name (without diacritics too) and „Jen aktivní" keeps the players of today's rosters, who carry
 * an „Aktivní" chip. The table sits in the white framed card. Every row comes from the server in
 * `players`: switching, searching and showing all rows happen on the client, without a request.
 * The first 25 rows are in the server HTML; a search shows every match.
 */
export function PlayerStats({ players }: { players: PlayerStat[] }) {
  const id = useId()
  const [sort, setSort] = useState<PlayerStatSort>('goals')
  const [query, setQuery] = useState('')
  const [activeOnly, setActiveOnly] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const deferredQuery = useDeferredValue(query)

  const ranked = useMemo(() => rankPlayerStats(players, sort), [players, sort])
  const found = useMemo(
    () => filterPlayerStats(ranked, { query: deferredQuery, activeOnly }),
    [ranked, deferredQuery, activeOnly],
  )
  const searching = deferredQuery.trim() !== ''
  const rows = expanded || searching ? found : found.slice(0, TOP)
  const rowsId = `${id}-rows`
  const toggleId = `${id}-toggle`
  const searchId = `${id}-hledat`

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
    <div className="max-w-[760px]">
      {/* The Tabs need block or grid flow (contain: inline-size), never a shrink-to-fit box. */}
      <div className="grid items-center gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
        <Tabs
          label="Řazení hráčů"
          idPrefix={id}
          items={VIEWS}
          value={sort}
          onChange={(next) => setSort(next as PlayerStatSort)}
        />
        <div className="flex items-center gap-3">
          <FilterButton pressed={activeOnly} onClick={() => setActiveOnly(!activeOnly)}>
            Jen aktivní
          </FilterButton>
          <SearchField
            id={searchId}
            label="Hledat hráče"
            hideLabel
            placeholder="Hledat hráče"
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 lg:w-72 lg:flex-none"
          />
        </div>
      </div>

      <div {...tabPanelProps(id, sort)} className="mt-6">
        <p aria-live="polite" className="mb-3 type-small text-ink-500">
          {searching || activeOnly
            ? `Nalezeno: ${plural(found.length, PLAYER_FORMS)}`
            : `Celkem ${plural(found.length, PLAYER_FORMS)}`}
        </p>

        {found.length === 0 ? (
          <EmptyState title="Takového hráče jsme nenašli">
            Zkuste jen část příjmení. Jména hráčů mládeže na webu neuvádíme.
          </EmptyState>
        ) : (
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
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {player.name}
                        {/* With „Jen aktivní" every row is active: the chip would only repeat. */}
                        {player.active && !activeOnly && <Chip>Aktivní</Chip>}
                      </span>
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
        )}

        {!searching && found.length > TOP && (
          <Button
            id={toggleId}
            variant="light"
            iconEnd={expanded ? ArrowUp : ChevronDown}
            aria-expanded={expanded}
            aria-controls={rowsId}
            onClick={onToggle}
            className="mt-6"
          >
            {expanded ? 'Zobrazit méně' : `Zobrazit všechny (${found.length})`}
          </Button>
        )}
      </div>
    </div>
  )
}
