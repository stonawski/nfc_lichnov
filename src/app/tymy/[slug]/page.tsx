import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'
import { loadHomeMatches } from '@/components/home/match-data'
import { TeamNextMatch } from '@/components/home/team-next-match'
import { MatchList } from '@/components/matches/match-list'
import { SectionHeader } from '@/components/section-header'
import { Roster, StaffList } from '@/components/teams/roster'
import { StandingsTable } from '@/components/teams/standings-table'
import { TeamHeader } from '@/components/teams/team-header'
import { isAdultTeam } from '@/config/teams'
import { trainingLabel } from '@/config/trainings'
import type { MatchView } from '@/lib/match-view'
import { getRecentResults, getUpcoming } from '@/lib/matches'
import { getRoster, getStaff } from '@/lib/roster'
import { getStandings } from '@/lib/standings'
import { getHomeTeams, getTeamBySlug } from '@/lib/teams'

export const revalidate = 300

/** „Poslední výsledky" and „Další zápasy" list this many matches each. */
const MATCH_LIMIT = 5

/** Every active team is prerendered; other slugs render on first visit (and 404 if unknown). */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    return (await getHomeTeams()).map((team) => ({ slug: team.slug }))
  } catch (error) {
    console.error(error)
    return []
  }
}

/** Active team by slug, or null. Inactive teams have no page. */
async function loadTeam(slug: string) {
  const team = await getTeamBySlug(slug)
  return team?.active ? team : null
}

export async function generateMetadata({ params }: PageProps<'/tymy/[slug]'>): Promise<Metadata> {
  const team = await loadTeam((await params).slug)
  if (!team) notFound()

  return {
    title: team.name,
    description: `Rozpis zápasů, tabulka a tréninky týmu ${team.name} NFC Lichnov.`,
  }
}

/** A failed query hides its section instead of failing the page. */
async function orElse<T>(load: Promise<T>, fallback: T): Promise<T> {
  try {
    return await load
  } catch (error) {
    console.error(error)
    return fallback
  }
}

type SectionProps = {
  id: string
  title: string
  link?: { href: string; label: string }
  children: ReactNode
}

function Section({ id, title, link, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="py-12 md:py-16">
      <Container>
        <SectionHeader id={id} title={title} link={link} />
        <div className="mt-6 md:mt-8">{children}</div>
      </Container>
    </section>
  )
}

/** A short match list under its own h3, without day or month headings. */
function MatchGroup({ id, title, matches }: { id: string; title: string; matches: MatchView[] }) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="mb-3 text-display-md text-forest md:mb-4">
        {title}
      </h3>
      <MatchList matches={matches} groupBy="none" />
    </section>
  )
}

export default async function TeamPage({ params }: PageProps<'/tymy/[slug]'>) {
  const { slug } = await params
  const team = await loadTeam(slug)
  if (!team) notFound()

  const adult = isAdultTeam(slug)
  const [matchCards, standings, results, upcoming, roster, staff] = await Promise.all([
    loadHomeMatches(),
    orElse(getStandings(slug), null),
    orElse(getRecentResults(slug, MATCH_LIMIT), []),
    // Matches awaiting their report („čeká na zápis") are never upcoming.
    orElse(getUpcoming({ teamSlug: slug, limit: MATCH_LIMIT }), []),
    // Youth players are never loaded (CLAUDE.md, privacy): their names cannot reach the page.
    adult ? orElse(getRoster(slug), null) : null,
    orElse(getStaff(slug), []),
  ])
  const card = matchCards?.teams.find((candidate) => candidate.slug === slug)
  const training = trainingLabel(slug)
  const programme = `/zapasy?tym=${encodeURIComponent(slug)}`

  return (
    <>
      <TeamHeader slug={team.slug} name={team.name} photo={team.hero_image_url || null} />

      {card && matchCards && card.fixtures.length > 0 && (
        <Section id="pristi-zapas" title="Příští zápas">
          <div className="max-w-[760px]">
            <TeamNextMatch team={card} renderedAt={matchCards.renderedAt} />
          </div>
        </Section>
      )}

      {standings && (
        <Section id="tabulka" title="Tabulka">
          <StandingsTable standings={standings} />
        </Section>
      )}

      {(results.length > 0 || upcoming.length > 0) && (
        <Section id="zapasy" title="Zápasy">
          <div className="flex flex-col gap-10 md:gap-14">
            {results.length > 0 && (
              <MatchGroup id="posledni-vysledky" title="Poslední výsledky" matches={results} />
            )}
            {upcoming.length > 0 && (
              <MatchGroup id="dalsi-zapasy" title="Další zápasy" matches={upcoming} />
            )}
          </div>
          <ButtonLink href={programme} variant="forest" chevron className="mt-8 md:mt-10">
            Celý rozpis
          </ButtonLink>
        </Section>
      )}

      {adult ? (
        roster &&
        roster.length > 0 && (
          <Section id="soupiska" title="Soupiska">
            <Roster groups={roster} />
          </Section>
        )
      ) : (
        <Section id="soupiska" title="Soupiska">
          <p>Soupisku mládežnických týmů nezveřejňujeme.</p>
        </Section>
      )}

      {staff.length > 0 && (
        <Section id="realizacni-tym" title="Realizační tým">
          <StaffList staff={staff} />
        </Section>
      )}

      {training && (
        <Section id="treninky" title="Tréninky">
          <p className="text-body-lg">{training}</p>
          {!adult && (
            <ButtonLink href="/nabor" chevron className="mt-6">
              Přijď na trénink
            </ButtonLink>
          )}
        </Section>
      )}
    </>
  )
}
