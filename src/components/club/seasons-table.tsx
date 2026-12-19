import { Fragment } from 'react'

import { Chip } from '@/components/ui/chip'
import { seasonNotes } from '@/content/club'
import { type ClubSeason, isPenaltyRecord, SEASON_OUTCOME_LABELS } from '@/lib/club-view'
import { cx } from '@/lib/cx'
import { plural, type PluralForms } from '@/lib/plural'

/**
 * Frame of the club's record tables (DESIGN.md v2, 7, Klubové stránky, Záznamy a statistiky):
 * white, sand-200 border, radius xl (lg below 640 px), shadow-soft.
 */
// Scrolls sideways only when an enlarged text makes the table wider than the page; relative keeps
// the sr-only heading words inside the scrolling frame.
export const tableFrameClass =
  'relative overflow-x-auto rounded-lg border border-sand-200 bg-white px-4 py-2 shadow-soft sm:rounded-xl sm:px-6 md:px-8'

/** Hidden below 768px: phones show sezóna, soutěž, body and umístění, the rest on a second row. */
const WIDE_ONLY = 'hidden md:table-cell'

const MATCH_FORMS: PluralForms = ['zápas', 'zápasy', 'zápasů']

const headCell = 'py-3 type-eyebrow text-ink-500'
// On phones the second row follows, so the main row keeps little bottom padding.
const cell = 'px-2 pt-3 pb-1 align-top md:px-3 md:pb-3'
// w-px shrinks number columns to their content, so soutěž gets the rest of the width.
const numberCell = cx(cell, 'w-px text-right tabular-nums whitespace-nowrap')

function Outcome({ season }: { season: ClubSeason }) {
  if (!season.outcome) return null
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <Chip variant={season.outcome === 'promotion' ? 'light' : 'status'}>
        {SEASON_OUTCOME_LABELS[season.outcome]}
      </Chip>
      {season.nextCompetition && (
        <span className="type-small text-ink-500">
          <span aria-hidden="true">→ </span>
          <span className="sr-only">do soutěže </span>
          {season.nextCompetition}
        </span>
      )}
    </span>
  )
}

/**
 * „Minuty pravdy": every season of the men's team, newest first, in a white framed table with
 * 14 px rows. Promotion and relegation are chips with the next season's competition after them;
 * unfinished seasons say „neúplné".
 */
export function SeasonsTable({
  seasons,
  labelledBy,
}: {
  seasons: ClubSeason[]
  labelledBy: string
}) {
  const hasIncomplete = seasons.some((season) => season.incomplete)
  // Newest first, so the last match is the oldest season with a four-number record.
  const firstPenaltySeason = seasons.filter((season) => isPenaltyRecord(season.record)).at(-1)

  return (
    <>
      <div className={tableFrameClass}>
        <table
          aria-labelledby={labelledBy}
          className="w-full border-collapse text-left type-small text-ink-900"
        >
          <thead>
            <tr className="border-b border-sand-200">
              <th scope="col" className={cx(headCell, 'w-px pr-2 pl-0 md:pr-3')}>
                Sezóna
              </th>
              <th scope="col" className={cx(headCell, 'px-2 md:px-3')}>
                Soutěž
              </th>
              <th scope="col" className={cx(headCell, numberCell, WIDE_ONLY)}>
                Zápasy
              </th>
              <th scope="col" className={cx(headCell, numberCell, WIDE_ONLY)}>
                Bilance
              </th>
              <th scope="col" className={cx(headCell, numberCell, WIDE_ONLY)}>
                Skóre
              </th>
              <th scope="col" className={cx(headCell, numberCell)}>
                Body
              </th>
              <th scope="col" className={cx(headCell, numberCell)}>
                <span className="md:hidden">Místo</span>
                <span className="hidden md:inline">Umístění</span>
              </th>
              <th scope="col" className={cx(headCell, cell, WIDE_ONLY, 'pr-0')}>
                Výsledek
              </th>
            </tr>
          </thead>
          <tbody>
            {seasons.map((season) => (
              <Fragment key={season.ordinal}>
                <tr className="border-sand-200 md:border-b">
                  <th
                    scope="row"
                    className="pt-3 pr-2 pb-1 pl-0 align-top font-bold whitespace-nowrap tabular-nums md:pr-3 md:pb-3"
                  >
                    {season.season}
                    {season.incomplete && (
                      <span className="block type-small font-normal text-ink-500">neúplné</span>
                    )}
                  </th>
                  <td className={cell}>{season.competition}</td>
                  <td className={cx(numberCell, WIDE_ONLY)}>{season.matches}</td>
                  <td className={cx(numberCell, WIDE_ONLY)}>{season.record}</td>
                  <td className={cx(numberCell, WIDE_ONLY)}>{season.score}</td>
                  <td className={cx(numberCell, 'font-bold')}>{season.points}</td>
                  <td className={numberCell}>
                    {season.position !== null && `${season.position}.`}
                  </td>
                  <td className={cx(cell, WIDE_ONLY, 'pr-0')}>
                    <Outcome season={season} />
                  </td>
                </tr>
                {/* Phones: matches, record, score and the outcome under the row, full width. */}
                <tr className="border-b border-sand-200 md:hidden">
                  <td colSpan={8} className="pt-1 pb-3 pl-0 type-small text-ink-500 tabular-nums">
                    <span className="whitespace-nowrap">{plural(season.matches, MATCH_FORMS)}</span>
                    {' · '}
                    <span className="whitespace-nowrap">bilance {season.record}</span>
                    {' · '}
                    <span className="whitespace-nowrap">skóre {season.score}</span>
                    {season.outcome && (
                      <span className="mt-2 block">
                        <Outcome season={season} />
                      </span>
                    )}
                  </td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 space-y-1 type-small text-ink-500">
        <p>Bilance uvádí výhry, remízy a prohry.</p>
        {firstPenaltySeason && (
          <p>
            Od ročníku {firstPenaltySeason.season} má bilance čtyři čísla: výhry, výhry na penalty,
            prohry na penalty a prohry.
          </p>
        )}
        {hasIncomplete && <p>Neúplné ročníky se nedohrály. {seasonNotes.covid}</p>}
      </div>
    </>
  )
}
