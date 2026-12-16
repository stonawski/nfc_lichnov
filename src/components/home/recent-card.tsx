import Link from 'next/link'

import { ButtonLink } from '@/components/button'
import { MatchCard } from '@/components/home/match-card'
import type { HomeFixture, HomeResult, HomeTeam } from '@/components/home/types'
import { ClubMark } from '@/components/matches/club-mark'
import { RESULT_LABEL, SCORE_COLOR, venueLabel } from '@/components/matches/match-row'
import { cx } from '@/lib/cx'
import { opponentOf } from '@/lib/match-view'

const venueClass = 'font-bold text-[#7FD6A3]'

function Result({ result, className }: { result: HomeResult; className?: string }) {
  const opponent = opponentOf(result)

  return (
    <li className={cx('flex-col', className)}>
      <p className="text-small text-paper/80 tabular-nums">
        {result.date} · <span className={venueClass}>{venueLabel(result)}</span>
      </p>
      {/* DESIGN.md section 8: who played whom first, then the score. */}
      <p className="mt-2 leading-snug font-semibold">
        <span className="sr-only">
          {result.home.name} vs {result.away.name}
        </span>
        <span aria-hidden="true">{opponent.name}</span>
      </p>
      <p className="mt-4 flex items-center gap-3">
        <ClubMark name={result.home.name} logo={result.home.logo} size={40} />
        <span
          className={cx(
            'text-[44px] leading-none font-black tracking-[-0.02em] tabular-nums',
            result.result ? SCORE_COLOR[result.result] : 'text-paper',
          )}
        >
          {result.score.home}:{result.score.away}
          {result.result && <span className="sr-only">, {RESULT_LABEL[result.result]}</span>}
        </span>
        <ClubMark name={result.away.name} logo={result.away.logo} size={40} />
      </p>
      {result.penalties && (
        <p className="mt-2 text-small text-paper/80 tabular-nums">
          pen. {result.penalties.home}:{result.penalties.away}
        </p>
      )}
      {(result.scorers ?? result.venue) && (
        <p className="mt-3 text-small text-paper/80">{result.scorers ?? result.venue}</p>
      )}
      <p className="mt-auto pt-5">
        <ButtonLink href={`/zapasy/${result.id}`} variant="link" chevron>
          Detail<span className="sr-only"> zápasu s {opponent.name}</span>
        </ButtonLink>
      </p>
    </li>
  )
}

/**
 * DESIGN.md section 6 (Karta „Odehrané zápasy"): the last two results side by side. Mobile
 * shows the latest one; between 1024 and 1279px the card is narrow, so both stack.
 */
function ResultsCard({ team }: { team: HomeTeam }) {
  return (
    <MatchCard title="Odehrané zápasy" team={team}>
      {team.results.length > 0 ? (
        <div className="@container mt-6">
          <ul className="grid gap-8 @md:grid-cols-2 @md:gap-6">
            {team.results.map((result, index) => (
              <Result
                key={result.id}
                result={result}
                className={index === 0 ? 'flex' : 'hidden lg:flex @md:flex'}
              />
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-6">První výsledek sezóny doplníme po víkendu.</p>
      )}
    </MatchCard>
  )
}

/** Přípravky play without results: their card lists the next fixtures instead. */
function ProgrammeCard({ team, fixtures }: { team: HomeTeam; fixtures: HomeFixture[] }) {
  return (
    <MatchCard title="Na programu" team={team}>
      {fixtures.length > 0 ? (
        <ul className="mt-6 border-t border-forest-2">
          {fixtures.map((fixture) => {
            const opponent = opponentOf(fixture)
            return (
              <li key={fixture.id} className="border-b border-forest-2">
                <Link
                  href={`/zapasy/${fixture.id}`}
                  className="-mx-3 grid grid-cols-[84px_minmax(0,1fr)] items-center gap-x-4 px-3 py-3 hover:bg-forest-2 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-brand"
                >
                  <span className="flex flex-col gap-1 tabular-nums">
                    <span className="text-small leading-none text-paper/80">
                      {fixture.shortDate}
                    </span>
                    <time dateTime={fixture.kickoff} className="text-[22px] leading-none font-bold">
                      <span className="sr-only">výkop </span>
                      {fixture.time}
                    </time>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="font-semibold">{opponent.name}</span>
                    <span className="text-small text-paper/80">
                      <span className={venueClass}>{venueLabel(fixture)}</span>
                      {fixture.round && ` · ${fixture.round}`}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-6">Další zápasy zatím nejsou v rozpisu.</p>
      )}
    </MatchCard>
  )
}

type RecentCardProps = {
  team: HomeTeam
  /** Fixtures after the featured one, for teams without scores. */
  following: HomeFixture[]
}

/** Second card: results, or for přípravky „Na programu". */
export function RecentCard({ team, following }: RecentCardProps) {
  return team.recordsScores ? (
    <ResultsCard team={team} />
  ) : (
    <ProgrammeCard team={team} fixtures={following} />
  )
}
