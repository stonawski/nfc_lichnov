import { ColumnHead, type LegendItem, TableLegend } from '@/components/abbr'
import { Crest } from '@/components/ui/crest'
import { decidesDrawsByPenalties } from '@/config/competitions'
import { cx } from '@/lib/cx'
import { formatLongDate } from '@/lib/kickoff'
import { OUR_CREST } from '@/lib/match-view'
import type { StandingRow, Standings } from '@/lib/standings'

/** Below 640 px the table keeps # / Tým / Z / B (DESIGN.md v2, 7, Tabulka soutěže). */
const WIDE_ONLY = 'hidden sm:table-cell'

// Zápasy and Body are words from 640 px; V / R / P stay letters (no room for three more words
// beside the club names in the panels), so the legend under the table explains them.
const PLAYED: LegendItem = { short: 'Z', full: 'Zápasy' }
const WINS: LegendItem = { short: 'V', full: 'Výhry' }
const DRAWS: LegendItem = { short: 'R', full: 'Remízy' }
const LOSSES: LegendItem = { short: 'P', full: 'Prohry' }
const POINTS: LegendItem = { short: 'B', full: 'Body' }

type StandingsTableProps = {
  standings: Standings
  /** A part of the table, such as `standingsWindow` on the home page; all rows by default. */
  rows?: StandingRow[]
  /** Hidden caption, such as „Tabulka: Okresní přebor". */
  caption: string
  /** White box with a sand-200 border and radius xl; off inside a panel that has its own field. */
  framed?: boolean
  /** 8 px cell padding instead of 12 px. */
  dense?: boolean
  className?: string
}

/**
 * League table, v2 (DESIGN.md v2, 7, Tabulka soutěže): eyebrow heads with `scope`, rows in 14 px
 * with sand-200 lines, crests 24 px, every number tabular. Our row: brand-50, rank brand-600,
 * name brand-900 / 700. Under the table the source and the latest sync, as meta.
 */
export function StandingsTable({
  standings,
  rows = standings.rows,
  caption,
  framed = true,
  dense = false,
  className,
}: StandingsTableProps) {
  const cell = cx('px-2 sm:px-3', dense ? 'py-2' : 'py-3')
  const number = cx(cell, 'text-right tabular-nums')
  const head = 'type-eyebrow text-ink-500'

  return (
    <div className={className}>
      <div
        className={cx(
          // relative: keeps the sr-only heading words inside the scrolling frame.
          'relative overflow-x-auto',
          framed && 'rounded-lg border border-sand-200 bg-white sm:rounded-xl',
        )}
      >
        <table className="w-full border-collapse text-left type-small text-ink-900">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-sand-200">
              <th scope="col" className={cx(head, cell, 'w-12 text-right')}>
                #
              </th>
              <th scope="col" className={cx(head, cell)}>
                Tým
              </th>
              <th scope="col" className={cx(head, number)}>
                <ColumnHead {...PLAYED} />
              </th>
              <th scope="col" className={cx(head, number, WIDE_ONLY)}>
                <ColumnHead {...WINS} letterOnly />
              </th>
              <th scope="col" className={cx(head, number, WIDE_ONLY)}>
                <ColumnHead {...DRAWS} letterOnly />
              </th>
              <th scope="col" className={cx(head, number, WIDE_ONLY)}>
                <ColumnHead {...LOSSES} letterOnly />
              </th>
              <th scope="col" className={cx(head, number, WIDE_ONLY)}>
                Skóre
              </th>
              <th scope="col" className={cx(head, number, 'pr-3 sm:pr-4')}>
                <ColumnHead {...POINTS} />
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.facrTeamId}
                aria-current={row.ours ? 'true' : undefined}
                className={cx(
                  'border-b border-sand-200 last:border-b-0',
                  row.ours && 'bg-brand-50',
                )}
              >
                <td
                  className={cx(
                    number,
                    'font-extrabold',
                    row.ours ? 'text-brand-600' : 'text-ink-500',
                  )}
                >
                  {row.rank}
                </td>
                <th
                  scope="row"
                  className={cx(
                    cell,
                    row.ours ? 'font-bold text-brand-900' : 'font-medium text-ink-900',
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Crest name={row.club} src={row.ours ? OUR_CREST : row.logo} size="xs" />
                    <span className="min-w-0">{row.club}</span>
                  </span>
                </th>
                <td className={number}>{row.played}</td>
                <td className={cx(number, WIDE_ONLY)}>{row.wins}</td>
                <td className={cx(number, WIDE_ONLY)}>{row.draws}</td>
                <td className={cx(number, WIDE_ONLY)}>{row.losses}</td>
                <td className={cx(number, WIDE_ONLY, 'whitespace-nowrap')}>
                  {row.goalsFor}:{row.goalsAgainst}
                </td>
                <td className={cx(number, 'pr-3 font-extrabold sm:pr-4')}>{row.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={cx('mt-3 space-y-1 type-small text-ink-500', !framed && 'px-2 sm:px-3')}>
        <TableLegend items={[PLAYED, POINTS]} className="sm:hidden" />
        <TableLegend items={[WINS, DRAWS, LOSSES]} className="hidden sm:block" />
        <p>
          Zdroj: FAČR
          {standings.updatedAt &&
            `, aktualizováno ${formatLongDate(new Date(standings.updatedAt))}`}
          {decidesDrawsByPenalties(standings.facrCompetitionId) &&
            '. Remízy rozhoduje penaltový rozstřel: vítěz získá 2 body, poražený 1 bod.'}
        </p>
      </div>
    </div>
  )
}
