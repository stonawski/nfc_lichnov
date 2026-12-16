import { ClubMark } from '@/components/matches/club-mark'
import { decidesDrawsByPenalties } from '@/config/competitions'
import { cx } from '@/lib/cx'
import { formatLongDate } from '@/lib/kickoff'
import { OUR_CREST } from '@/lib/match-view'
import type { Standings } from '@/lib/standings'

/** Hidden below 640px: the table keeps #, klub, Z, skóre and B there. */
const WIDE_ONLY = 'hidden sm:table-cell'

const headCell = 'py-3 text-eyebrow text-ink/70'
const numberCell = 'px-2 py-3 text-right tabular-nums sm:px-3'

function Abbr({ short, title }: { short: string; title: string }) {
  return (
    <abbr title={title} className="no-underline">
      {short}
    </abbr>
  )
}

/**
 * League table from the FAČR sync. Our row has a club-green bar on the left and bold text.
 * The caption names the source and the latest sync. Competitions that decide draws by
 * penalties get a line under it, because their points do not add up to 3 per win.
 */
export function StandingsTable({ standings }: { standings: Standings }) {
  return (
    <>
      <StandingsGrid standings={standings} />
      {decidesDrawsByPenalties(standings.facrCompetitionId) && (
        <p className="mt-2 text-small text-ink/70">
          Remízy rozhoduje penaltový rozstřel. Vítěz získá 2 body, poražený 1 bod a FAČR je
          započítává do výher a proher.
        </p>
      )}
    </>
  )
}

function StandingsGrid({ standings }: { standings: Standings }) {
  return (
    <table className="w-full caption-bottom border-collapse text-left">
      <caption className="mt-4 text-left text-small text-ink/70">
        Zdroj: FAČR
        {standings.updatedAt && `, aktualizováno ${formatLongDate(new Date(standings.updatedAt))}`}
      </caption>
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className={cx(headCell, 'w-10 pr-2 pl-3 text-right')}>
            #
          </th>
          <th scope="col" className={cx(headCell, 'px-2 sm:px-3')}>
            Klub
          </th>
          <th scope="col" className={cx(headCell, numberCell)}>
            <Abbr short="Z" title="Zápasy" />
          </th>
          <th scope="col" className={cx(headCell, numberCell, WIDE_ONLY)}>
            <Abbr short="V" title="Výhry" />
          </th>
          <th scope="col" className={cx(headCell, numberCell, WIDE_ONLY)}>
            <Abbr short="R" title="Remízy" />
          </th>
          <th scope="col" className={cx(headCell, numberCell, WIDE_ONLY)}>
            <Abbr short="P" title="Prohry" />
          </th>
          <th scope="col" className={cx(headCell, numberCell)}>
            Skóre
          </th>
          <th scope="col" className={cx(headCell, numberCell, 'pr-3')}>
            <Abbr short="B" title="Body" />
          </th>
        </tr>
      </thead>
      <tbody>
        {standings.rows.map((row) => (
          <tr
            key={row.facrTeamId}
            aria-current={row.ours ? 'true' : undefined}
            className={cx('border-b border-line', row.ours && 'bg-paper-2 font-bold')}
          >
            <td
              className={cx(
                'relative py-3 pr-2 pl-3 text-right tabular-nums',
                row.ours &&
                  'before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-club-green',
              )}
            >
              {row.rank}
            </td>
            <th
              scope="row"
              className={cx('px-2 py-3 sm:px-3', row.ours ? 'font-bold' : 'font-normal')}
            >
              <span className="flex items-center gap-2.5">
                <ClubMark name={row.club} logo={row.ours ? OUR_CREST : row.logo} size={24} />
                <span className="min-w-0">{row.club}</span>
              </span>
            </th>
            <td className={numberCell}>{row.played}</td>
            <td className={cx(numberCell, WIDE_ONLY)}>{row.wins}</td>
            <td className={cx(numberCell, WIDE_ONLY)}>{row.draws}</td>
            <td className={cx(numberCell, WIDE_ONLY)}>{row.losses}</td>
            <td className={cx(numberCell, 'whitespace-nowrap')}>
              {row.goalsFor}:{row.goalsAgainst}
            </td>
            <td className={cx(numberCell, 'pr-3 font-bold')}>{row.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
