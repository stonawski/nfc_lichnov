'use client'

import { ArrowUp, ChevronDown } from 'lucide-react'
import Image from 'next/image'
import { useId, useMemo, useState } from 'react'

import { Abbr, ColumnHead, TableLegend } from '@/components/abbr'
import { Button } from '@/components/ui/button'
import { tabPanelProps } from '@/components/ui/tab-ids'
import { Tabs } from '@/components/ui/tabs'
import { cx } from '@/lib/cx'
import { plural } from '@/lib/plural'
import type { PlayerView } from '@/lib/roster-view'
import {
  formatMetric,
  metricLeader,
  metricValue,
  rankSeason,
  SEASON_METRICS,
  type SeasonMetric,
} from '@/lib/season-stats'

/** Rows shown before „Zobrazit všechny". */
const TOP = 10

/** Key to the letter headings below 640 px (from 640 px the headings are words). */
const LEGEND = SEASON_METRICS.map(({ short, label }) => ({ short, full: label }))

const headCell = 'px-2 py-3 type-eyebrow text-ink-500 sm:px-3'
// From 640 px the headings are words, so the columns get room for two lines of them.
const numberCell = 'w-16 px-2 py-3 text-center tabular-nums sm:w-24 sm:px-3'
// Below 640 px the table scrolls sideways under the rank and the name, which stay in place.
const rankCell = 'sticky left-0 z-10 w-16 bg-white pr-2 pl-4 text-right sm:static sm:pr-3 sm:pl-6'
const nameCell =
  'sticky left-16 z-10 bg-white after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-sand-200 sm:static sm:after:hidden'

/** The small card of a yellow or red card next to its column heading (DESIGN.md v2, 7). */
function CardMark({ tone }: { tone: 'yellow' | 'red' }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'mr-1 inline-block h-3 w-2 rounded-[2px] align-[-1px]',
        tone === 'yellow' ? 'bg-card-yellow' : 'bg-card-red',
      )}
    />
  )
}

function Avatar({ photo }: { photo: string | null }) {
  return (
    <span className="relative hidden size-10 shrink-0 overflow-hidden rounded-full bg-brand-900 ring-1 ring-sand-200 sm:block">
      <Image
        src={photo ?? '/player-placeholder.webp'}
        alt=""
        fill
        sizes="40px"
        className={photo ? 'object-cover object-top' : 'object-cover object-center'}
      />
    </span>
  )
}

/** "č. 11 · Stoper", or just the position. */
function playerMeta(player: PlayerView): string {
  return [player.number !== null ? `č. ${player.number}` : null, player.position]
    .filter(Boolean)
    .join(' · ')
}

/**
 * Season statistics of a team (DESIGN.md v2, 7, Týmy): a segment group switches the metric, two
 * summary cards (radius lg) name the leader and the value, and the player table (at least 760 px
 * wide, scrolling sideways in its radius xl frame) ranks everyone by it, the metric's column in
 * bold. Ported from Daniel's team page; only for teams that show player names (CLAUDE.md, Privacy).
 * Every row is in the HTML from the server; switching sorts on the client without a request.
 */
export function SeasonStats({ players, season }: { players: PlayerView[]; season: string | null }) {
  const id = useId()
  const [metric, setMetric] = useState<SeasonMetric>('goals')
  const [expanded, setExpanded] = useState(false)

  const ranked = useMemo(() => rankSeason(players, metric), [players, metric])
  const option = SEASON_METRICS.find((item) => item.id === metric) ?? SEASON_METRICS[0]
  const leader = metricLeader(ranked)
  const rows = expanded ? ranked : ranked.slice(0, TOP)
  const rowsId = `${id}-rows`
  const toggleId = `${id}-toggle`

  function onToggle() {
    setExpanded(!expanded)
    if (expanded) {
      requestAnimationFrame(() =>
        document.getElementById(toggleId)?.scrollIntoView({ block: 'center' }),
      )
    }
  }

  return (
    <>
      <Tabs
        label="Metrika statistik"
        idPrefix={id}
        items={SEASON_METRICS.map(({ id: item, label }) => ({ id: item, label }))}
        value={metric}
        onChange={(next) => setMetric(next as SeasonMetric)}
      />

      <div
        {...tabPanelProps(id, metric)}
        className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[256px_minmax(0,1fr)] lg:items-start lg:gap-6"
      >
        <div className="grid grid-cols-2 gap-4 lg:sticky lg:top-48 lg:grid-cols-1">
          <div className="rounded-lg border border-sand-200 bg-card p-5">
            <p className="type-eyebrow text-ink-500">Lídr</p>
            <p className="mt-2 type-subtitle leading-tight text-balance text-brand-900">
              {leader ? leader.player.name : 'Zatím nikdo'}
            </p>
            {leader && leader.others > 0 && (
              <p className="mt-1 type-meta text-ink-500">
                a {plural(leader.others, ['další hráč', 'další hráči', 'dalších hráčů'])}
              </p>
            )}
          </div>
          <div className="rounded-lg border border-sand-200 bg-card p-5">
            <p className="type-eyebrow text-ink-500">{option.title}</p>
            <p className="mt-2 type-figure text-brand-900">
              {formatMetric(leader ? leader.player.value : 0, metric)}
            </p>
          </div>
        </div>

        <div>
          <div
            role="region"
            aria-label="Tabulka statistik hráčů"
            tabIndex={0}
            // relative: keeps the sr-only heading words inside the scrolling frame.
            className="relative overflow-x-auto rounded-lg border border-sand-200 bg-white shadow-soft sm:rounded-xl"
          >
            {/* Phones: as wide as its columns (so the sticky ones keep their widths), from 640 px at least 760 px. */}
            <table className="w-max min-w-full border-collapse text-left type-small text-ink-900 sm:w-full sm:min-w-[760px]">
              <caption className="sr-only">
                Statistiky hráčů{season ? `, sezóna ${season}` : ''}, řazeno podle: {option.title}
              </caption>
              <thead>
                <tr className="border-b border-sand-200">
                  <th scope="col" className={cx(headCell, rankCell)}>
                    <Abbr short="#" title="Pořadí" />
                  </th>
                  <th scope="col" className={cx(headCell, nameCell)}>
                    Hráč
                  </th>
                  {SEASON_METRICS.map((item) => (
                    <th
                      key={item.id}
                      scope="col"
                      aria-sort={item.id === metric ? 'descending' : undefined}
                      className={cx(
                        headCell,
                        numberCell,
                        // The last column has more right padding: 16 px wider keeps „Góly na
                        // zápas" on two lines.
                        'last:pr-4 last:sm:w-28 last:sm:pr-6',
                        item.id === metric && 'text-brand-600',
                      )}
                    >
                      <span className="inline-flex items-center justify-center">
                        {item.id === 'yellow' && <CardMark tone="yellow" />}
                        {item.id === 'red' && <CardMark tone="red" />}
                        <span className="text-balance">
                          <ColumnHead short={item.short} full={item.label} />
                        </span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody id={rowsId}>
                {rows.map((player) => (
                  <tr key={player.id} className="border-b border-sand-200 last:border-b-0">
                    <td className={cx(rankCell, 'py-3 font-extrabold text-ink-500 tabular-nums')}>
                      {player.rank}.
                    </td>
                    <th scope="row" className={cx(nameCell, 'px-2 py-3 font-normal sm:px-3')}>
                      <span className="flex min-w-0 items-center gap-3">
                        <Avatar photo={player.photo} />
                        {/* Long names and positions wrap inside the 144 px phone column. */}
                        <span className="w-36 min-w-0 break-words sm:w-auto">
                          <span className="block font-extrabold text-brand-900">{player.name}</span>
                          <span className="block type-small text-ink-500">
                            {playerMeta(player)}
                          </span>
                        </span>
                      </span>
                    </th>
                    {SEASON_METRICS.map((item) => (
                      <td
                        key={item.id}
                        className={cx(
                          numberCell,
                          'last:pr-4 last:sm:pr-6',
                          item.id === metric
                            ? 'font-extrabold text-brand-900'
                            : 'font-medium text-ink-500',
                        )}
                      >
                        {formatMetric(metricValue(player, item.id), item.id)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TableLegend items={LEGEND} className="mt-3 type-small text-ink-500 sm:hidden" />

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
      </div>
    </>
  )
}
