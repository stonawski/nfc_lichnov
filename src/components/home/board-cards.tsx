import { MapPin } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { FlipCountdown } from '@/components/home/flip-countdown'
import type { HomeFixture, HomeResult, HomeTeam } from '@/components/home/types'
import { matchLabel, penaltiesText, venueLabel } from '@/components/matches/match-text'
import { ResultChip } from '@/components/matches/result-chip'
import { buttonClass } from '@/components/ui/button'
import { Crest } from '@/components/ui/crest'
import {
  daysAheadText,
  isFarAhead,
  phaseAt,
  pragueDaysUntil,
  splitCountdown,
} from '@/lib/countdown'
import { cx } from '@/lib/cx'
import { type MatchClub, opponentOf } from '@/lib/match-view'

/*
 * The two cards of the home page match board (DESIGN.md v2, 7, Zápasy na homepage): the next
 * match on brand-900 with the flip countdown, and the last result on white. Both are links to the
 * match as a whole; the map link in the dark card sits above that overlay.
 */

const cardShell =
  'relative isolate flex min-h-76 flex-col rounded-lg p-6 sm:min-h-82 sm:rounded-xl md:p-8'

/** Covers the whole card; the content above it does not take pointer events. */
function CardLink({ href, label, onDark }: { href: string; label: string; onDark?: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cx(
        'absolute inset-0 z-1 rounded-[inherit] focus-visible:outline-offset-4',
        onDark && 'focus-visible:outline-white',
      )}
    />
  )
}

type HeaderProps = { title: string; team: HomeTeam; aside?: ReactNode; onDark?: boolean }

function CardHeader({ title, team, aside, onDark = false }: HeaderProps) {
  return (
    // Below 640 px the competition line goes under the eyebrow, so neither has to wrap.
    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <h2 className={cx('type-eyebrow', onDark ? 'text-mint' : 'text-brand-600')}>
        {title}
        <span className="sr-only">, {team.name}</span>
      </h2>
      {aside && (
        <p
          className={cx(
            'type-small sm:max-w-[60%] sm:text-right',
            onDark ? 'text-on-dark-muted' : 'text-ink-500',
          )}
        >
          {aside}
        </p>
      )}
    </div>
  )
}

/** Crest lg and the club name (14 px / 800); a long name wraps, it is never cut. */
function Club({ club, onDark = false }: { club: MatchClub; onDark?: boolean }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-3 text-center">
      <Crest name={club.name} src={club.logo} size="lg" />
      <span
        className={cx(
          'text-[0.875rem] leading-[1.3] font-extrabold text-balance break-words',
          onDark ? 'text-white' : 'text-brand-900',
        )}
      >
        {club.name}
      </span>
    </span>
  )
}

/** The inner field of a card without a match. */
function NoMatch({ onDark = false, children }: { onDark?: boolean; children: ReactNode }) {
  return (
    <div
      className={cx(
        'my-auto rounded-lg border px-6 py-8 text-center type-body',
        onDark
          ? 'border-white/16 bg-white/6 text-on-dark-muted'
          : 'border-sand-200 bg-sand-50 text-ink-500',
      )}
    >
      {children}
    </div>
  )
}

/** Round and competition for the right side of a card header. */
function competitionLine(match: { round: string | null; competition: string }): string {
  return [match.competition, match.round].filter(Boolean).join(' · ')
}

type NextFixtureCardProps = {
  team: HomeTeam
  /** The featured fixture at `now`, or null when the team has none left. */
  fixture: HomeFixture | null
  now: number
  className?: string
}

/**
 * „Další zápas": brand-900, shadow-lg, a brand-500 glow top right. Clubs, then the countdown
 * (`Countdown`: „za N dní", the flip tiles in the last 14 days, „Právě se hraje" for 120 minutes
 * from kickoff), then the kickoff day and time with the time in mint. At the bottom the venue and
 * the „Na mapě" map link.
 */
export function NextFixtureCard({ team, fixture, now, className }: NextFixtureCardProps) {
  return (
    <article
      className={cx(cardShell, 'overflow-hidden bg-brand-900 text-white shadow-lg', className)}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_12%,rgb(0_146_63/0.34),transparent_34%)]"
      />
      {fixture && (
        <CardLink
          href={`/zapasy/${fixture.id}`}
          label={`Detail zápasu ${matchLabel(fixture)}`}
          onDark
        />
      )}
      <div className="pointer-events-none flex flex-1 flex-col">
        <CardHeader
          title="Další zápas"
          team={team}
          aside={fixture && competitionLine(fixture)}
          onDark
        />
        {fixture ? (
          <Fixture fixture={fixture} now={now} />
        ) : (
          <NoMatch onDark>
            Pro tento tým zatím nemáme naplánovaný zápas. Rozpis doplníme, jakmile ho svaz zveřejní.
          </NoMatch>
        )}
      </div>
    </article>
  )
}

/**
 * Between the clubs and the kickoff line: „Právě se hraje" from kickoff, the flip countdown in
 * the last 14 days, and further ahead only „za N dní" (no running seconds for a match months
 * away; the date is the line under it).
 */
function Countdown({ kickoff, now }: { kickoff: number; now: number }) {
  if (phaseAt(kickoff, now) === 'live') {
    return (
      <p className="flex items-center gap-3 type-h3 text-white">
        <span aria-hidden="true" className="size-2 rounded-full bg-mint" />
        Právě se hraje
      </p>
    )
  }
  if (isFarAhead(kickoff, now)) {
    return (
      <p className="type-countdown text-white tabular-nums">
        {daysAheadText(pragueDaysUntil(kickoff, now))}
      </p>
    )
  }
  return <FlipCountdown parts={splitCountdown(kickoff - now)} />
}

function Fixture({ fixture, now }: { fixture: HomeFixture; now: number }) {
  const kickoff = Date.parse(fixture.kickoff)

  return (
    <>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3">
        <Club club={fixture.home} onDark />
        <span aria-hidden="true" className="mt-6 type-eyebrow text-on-dark-muted sm:mt-8">
          vs
        </span>
        <Club club={fixture.away} onDark />
      </div>

      <div className="mt-6 flex min-h-[4.5rem] flex-col items-center justify-center md:min-h-20">
        <Countdown kickoff={kickoff} now={now} />
      </div>

      <p className="mt-4 text-center text-[1rem] leading-snug font-bold tabular-nums">
        <time dateTime={fixture.kickoff}>
          <span className="sr-only">Výkop </span>
          {fixture.weekdayDate} <span className="text-mint">{fixture.time}</span>
        </time>
      </p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="type-small text-on-dark-muted">
          {[venueLabel(fixture), fixture.pitch].filter(Boolean).join(' · ')}
        </p>
        {fixture.mapUrl && (
          <a
            href={fixture.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass('ghost', 'sm', 'pointer-events-auto relative z-10')}
          >
            <MapPin size={16} aria-hidden="true" className="shrink-0" />
            <span>Na mapě</span>
            <span className="sr-only"> (otevře se v novém okně)</span>
          </a>
        )}
      </div>
    </>
  )
}

type RecentCardProps = {
  team: HomeTeam
  /** Fixtures after the featured one, for teams without scores. */
  following: HomeFixture[]
  className?: string
}

/** Second card: the last result, or for přípravky (no scores) „Na programu". */
export function RecentCard({ team, following, className }: RecentCardProps) {
  return team.recordsScores ? (
    <LastResultCard team={team} result={team.results[0] ?? null} className={className} />
  ) : (
    <ProgrammeCard team={team} fixtures={following} className={className} />
  )
}

const lightShell = 'border border-sand-200 bg-white shadow-soft'

/**
 * „Poslední výsledek": white, sand-200 border, shadow-soft. Crests lg with the names under them,
 * „Konečný stav", the score (score-xl brand-900) and the outcome chip between them, our scorers
 * under the clubs (only teams with public names), the date under a line.
 */
function LastResultCard({
  team,
  result,
  className,
}: {
  team: HomeTeam
  result: HomeResult | null
  className?: string
}) {
  return (
    <article
      className={cx(
        cardShell,
        lightShell,
        result &&
          'hover:shadow-lg motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
        className,
      )}
    >
      {result && (
        <CardLink
          href={`/zapasy/${result.id}`}
          label={`Detail zápasu ${matchLabel(result)}, ${result.score.home}:${result.score.away}`}
        />
      )}
      <div className="pointer-events-none flex flex-1 flex-col">
        <CardHeader
          title="Poslední výsledek"
          team={team}
          aside={result && competitionLine(result)}
        />
        {result ? (
          <>
            {/* Centred in the height the dark card gives the row from 1024 px. */}
            <div className="my-auto py-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3 sm:gap-6">
                <Club club={result.home} />
                <div className="flex flex-col items-center pt-3 text-center sm:pt-4">
                  <span className="type-eyebrow text-ink-500">Konečný stav</span>
                  <span className="mt-2 type-score-xl whitespace-nowrap text-brand-900">
                    {result.score.home}:{result.score.away}
                  </span>
                  {result.penalties && (
                    <span className="mt-2 type-meta text-ink-500 tabular-nums">
                      {penaltiesText(result.penalties)}
                    </span>
                  )}
                  {result.result && (
                    <ResultChip
                      result={result.result}
                      onPenalties={result.onPenalties}
                      className="mt-3"
                    />
                  )}
                </div>
                <Club club={result.away} />
              </div>
              {result.scorers && (
                <p className="mt-4 text-center type-small text-ink-500">{result.scorers}</p>
              )}
            </div>
            <p className="border-t border-sand-200 pt-4 type-small text-ink-500 tabular-nums">
              {result.date} · {venueLabel(result)}
            </p>
          </>
        ) : (
          <NoMatch>
            Pro tento tým zatím nemáme odehraný zápas. Výsledek doplníme hned po prvním utkání.
          </NoMatch>
        )}
      </div>
    </article>
  )
}

/** Přípravky play without results: their card lists the next fixtures instead. */
function ProgrammeCard({
  team,
  fixtures,
  className,
}: {
  team: HomeTeam
  fixtures: HomeFixture[]
  className?: string
}) {
  return (
    <article className={cx(cardShell, lightShell, className)}>
      <CardHeader title="Na programu" team={team} />
      {fixtures.length > 0 ? (
        <ul className="mt-4 divide-y divide-sand-200">
          {fixtures.map((fixture) => {
            const opponent = opponentOf(fixture)
            return (
              <li key={fixture.id}>
                <Link
                  href={`/zapasy/${fixture.id}`}
                  className="-mx-3 grid min-h-11 grid-cols-[88px_minmax(0,1fr)] items-center gap-x-4 rounded-md px-3 py-3 hover:bg-sand-100 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"
                >
                  <span className="flex flex-col gap-1 tabular-nums">
                    <span className="type-small text-ink-500">{fixture.shortDate}</span>
                    <time
                      dateTime={fixture.kickoff}
                      className="text-[1.25rem] leading-none font-black text-brand-900"
                    >
                      <span className="sr-only">výkop </span>
                      {fixture.time}
                    </time>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-[1rem] leading-snug font-extrabold text-brand-900">
                      {opponent.name}
                    </span>
                    <span className="type-small text-ink-500">
                      {[venueLabel(fixture), fixture.round].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <NoMatch>
          Další zápasy zatím nejsou v rozpisu. Doplníme je, jakmile je svaz zveřejní.
        </NoMatch>
      )}
      <p className="mt-auto border-t border-sand-200 pt-4 type-small text-ink-500">
        Přípravky hrají bez zapisování výsledků.
      </p>
    </article>
  )
}
