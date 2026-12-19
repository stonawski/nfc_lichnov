import { ArrowDown, ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { MatchList } from '@/components/matches/match-list'
import { NearestMatch } from '@/components/matches/nearest-match'
import { TeamFilter } from '@/components/matches/team-filter'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { daysAheadText, isFarAhead, pragueDaysUntil } from '@/lib/countdown'
import { formatWeekdayDate } from '@/lib/kickoff'
import { type MatchView, isUpcoming, pastMatches } from '@/lib/match-view'
import { type SeasonTeam, getSeasonMatches, getSeasonTeams } from '@/lib/matches'

export const metadata: Metadata = {
  title: 'Zápasy',
  description: 'Program a výsledky zápasů všech týmů NFC Lichnov.',
  // The `?tym=` filter shows a part of the same list: one canonical URL.
  alternates: { canonical: '/zapasy' },
}

/** Cards before „Zobrazit další": two full rows of two and three columns. */
const VISIBLE = 6

/**
 * The season as the page shows it: the program (scheduled matches that have not kicked off, the
 * first of them as „Nejbližší zápas") and the rest, newest first: played, awaiting their report,
 * or undocumented. `now` is the request time in ms.
 */
type Programme = {
  nearest: MatchView | null
  program: MatchView[]
  past: MatchView[]
  now: number
}

type Season = Programme & {
  teams: SeasonTeam[]
  /** The `?tym=` slug, or null for every team. */
  active: string | null
  /** `?tym=` names a team without league matches this season (předpřípravka) or no team. */
  unknown: boolean
  total: number
}

function splitSeason(matches: MatchView[], now: number): Programme {
  const [nearest = null, ...program] = matches.filter((match) => isUpcoming(match, now))
  return { nearest, program, past: pastMatches(matches, now), now }
}

/**
 * The winter break (club decision, December 2026): with no match in the next 14 days, the
 * results come first. Before the first match of a season the program stays on top, so the page
 * never opens with an empty results list.
 */
function resultsFirst({ nearest, past, now }: Programme): boolean {
  return past.length > 0 && (!nearest || isFarAhead(nearest.kickoff.getTime(), now))
}

/** The `?tym=` filter is read per request; the match data itself is cached for five minutes. */
async function loadSeason(requested: string | null): Promise<Season | null> {
  try {
    const teams = await getSeasonTeams()
    // An unknown slug gets a notice, never another team's matches.
    if (requested && !teams.some((team) => team.slug === requested)) {
      return {
        teams,
        active: requested,
        unknown: true,
        total: 0,
        nearest: null,
        program: [],
        past: [],
        now: Date.now(),
      }
    }
    const matches = await getSeasonMatches(requested ?? undefined)
    return {
      teams,
      active: requested,
      unknown: false,
      total: matches.length,
      ...splitSeason(matches, Date.now()),
    }
  } catch (error) {
    console.error(error)
    return null
  }
}

function Section({
  id,
  eyebrow,
  title,
  tone,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  tone: 'white' | 'sand'
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className={tone === 'white' ? 'bg-white py-16 md:py-24' : 'bg-sand-100 py-16 md:py-24'}
    >
      <Container>
        <SectionHeading id={id} eyebrow={eyebrow} title={title} />
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  )
}

const PROGRAM_ID = 'program'

/** The program list after the nearest match, or why it is empty. */
function ProgramList({ nearest, program }: Pick<Programme, 'nearest' | 'program'>) {
  if (program.length > 0) return <MatchList matches={program} groupBy="none" limit={VISIBLE} />
  return nearest ? (
    <EmptyState title="Další zápasy zatím nejsou v rozpisu">
      Naplánovaný je jen nejbližší zápas. Další doplníme, jakmile je svaz zveřejní.
    </EmptyState>
  ) : (
    <EmptyState title="Teď nás žádný zápas nečeká">
      Další zápasy doplníme, jakmile svaz zveřejní rozpis.
    </EmptyState>
  )
}

function ResultsList({ past }: Pick<Programme, 'past'>) {
  return past.length > 0 ? (
    <MatchList matches={past} groupBy="none" limit={VISIBLE} />
  ) : (
    <EmptyState title="Zatím nemáme odehraný zápas">
      Výsledky doplníme hned po prvním utkání sezóny.
    </EmptyState>
  )
}

/**
 * The line above the results in the winter break: when the nearest match is and the jump to the
 * program under the results. Without a nearest match the program only has its empty state, so
 * there is nothing to jump to.
 */
function WinterBreakNote({ nearest, now }: { nearest: MatchView; now: number }) {
  const kickoff = nearest.kickoff.getTime()
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm ring-1 ring-sand-200 ring-inset sm:px-6">
      <p className="type-body text-ink-900">
        <span className="font-bold text-brand-900">Nejbližší zápas: </span>
        <span className="tabular-nums">
          <span className="whitespace-nowrap">
            {formatWeekdayDate(nearest.kickoff, new Date(now))},
          </span>{' '}
          <span className="whitespace-nowrap">{daysAheadText(pragueDaysUntil(kickoff, now))}.</span>
        </span>
      </p>
      <ButtonLink href={`#${PROGRAM_ID}`} variant="light" size="sm" iconEnd={ArrowDown}>
        Program
      </ButtonLink>
    </div>
  )
}

/**
 * Nejbližší zápas on top, then the program and the results, each with its empty state. In the
 * winter break (`resultsFirst`) the results come first and the program, with the nearest match
 * at its top, follows them.
 */
function SeasonMatches(season: Programme) {
  const { nearest, program, past, now } = season

  if (resultsFirst(season)) {
    return (
      <>
        {nearest && (
          <Container className="pb-16 md:pb-24">
            <WinterBreakNote nearest={nearest} now={now} />
          </Container>
        )}

        <Section id="vysledky" eyebrow="Odehráno" title="Odehrané zápasy" tone="white">
          <ResultsList past={past} />
        </Section>

        <Section id={PROGRAM_ID} eyebrow="Program" title="Následující zápasy" tone="sand">
          {nearest && (
            <div className="mb-8">
              <NearestMatch match={nearest} />
            </div>
          )}
          <ProgramList nearest={nearest} program={program} />
        </Section>
      </>
    )
  }

  return (
    <>
      {nearest && (
        <Container className="pb-16 md:pb-24">
          <NearestMatch match={nearest} />
        </Container>
      )}

      <Section id={PROGRAM_ID} eyebrow="Program" title="Následující zápasy" tone="white">
        <ProgramList nearest={nearest} program={program} />
      </Section>

      <Section id="vysledky" eyebrow="Odehráno" title="Odehrané zápasy" tone="sand">
        <ResultsList past={past} />
      </Section>
    </>
  )
}

export default async function MatchesPage({ searchParams }: PageProps<'/zapasy'>) {
  const { tym } = await searchParams
  const season = await loadSeason(typeof tym === 'string' && tym !== '' ? tym : null)

  return (
    <>
      <PageHeader
        eyebrow="Zápasy"
        title="Program"
        accent="a výsledky."
        lead="Nejbližší zápasy i odehraná utkání všech týmů NFC Lichnov v aktuální sezóně."
      >
        {season && season.teams.length > 0 && (
          <TeamFilter teams={season.teams} active={season.active} />
        )}
      </PageHeader>

      {!season ? (
        <Container className="pb-16 md:pb-24">
          <ErrorState />
        </Container>
      ) : season.unknown ? (
        <Container className="pb-16 md:pb-24">
          <EmptyState
            title="Pro tento tým zápasy nevedeme"
            action={
              <ButtonLink href="/zapasy" variant="light" size="sm" iconEnd={ArrowRight}>
                Zápasy všech týmů
              </ButtonLink>
            }
          >
            Svaz pro něj v této sezóně žádné soutěžní zápasy nevypsal.
          </EmptyState>
        </Container>
      ) : season.total > 0 ? (
        <SeasonMatches
          nearest={season.nearest}
          program={season.program}
          past={season.past}
          now={season.now}
        />
      ) : (
        <Container className="pb-16 md:pb-24">
          <EmptyState title="Zatím tu nejsou žádné zápasy">
            Rozpis doplníme, jakmile ho svaz zveřejní.
          </EmptyState>
        </Container>
      )}
    </>
  )
}
