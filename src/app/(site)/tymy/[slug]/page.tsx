import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Fragment, type ReactNode } from 'react'

import { JsonLd } from '@/components/json-ld'
import { PlayerStrip } from '@/components/teams/player-strip'
import { StaffList } from '@/components/teams/roster'
import { SeasonStats } from '@/components/teams/season-stats'
import { type TeamFact, TeamHero } from '@/components/teams/team-hero'
import {
  ClubContactActions,
  type Loaded,
  MatchGroup,
  type SectionLink,
  TeamSection,
  TeamSectionNav,
  TeamStandings,
  type SectionTone,
  TeamTrainings,
} from '@/components/teams/team-sections'
import { EmptyState, ErrorState } from '@/components/ui/data-state'
import { SectionHeading } from '@/components/ui/section-heading'
import { recordsScores, teamCompetitionLabel } from '@/config/competitions'
import { isAdultTeam, showsTeamForm, teamCategory } from '@/config/teams'
import { trainingParts } from '@/config/trainings'
import { staffEmptyText } from '@/content/recruitment'
import { breadcrumbJsonLd, teamJsonLd } from '@/lib/json-ld'
import { getGalleries } from '@/lib/galleries'
import { getCurrentSeason, getCurrentTeamSeason, getPastMatches, getUpcoming } from '@/lib/matches'
import { getRoster, getStaff } from '@/lib/roster'
import { getStandings } from '@/lib/standings'
import { SITE_URL } from '@/lib/site-url'
import { pointsLabel, teamForm, teamRecord } from '@/lib/team-view'
import { getHomeTeams, getTeamBySlug } from '@/lib/teams'

export const revalidate = 300

/** „Poslední zápasy" and „Další zápasy" list this many matches each. */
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
    alternates: { canonical: teamPath(team.slug) },
  }
}

function teamPath(slug: string): string {
  return `/tymy/${encodeURIComponent(slug)}`
}

/** A failed query becomes an error state in its own section instead of failing the page. */
async function settle<T>(load: Promise<T>): Promise<Loaded<T>> {
  try {
    return { ok: true, value: await load }
  } catch (error) {
    console.error(error)
    return { ok: false }
  }
}

/**
 * A section of the team page: `render` gives the content of a white or sand-100 section, `band`
 * a full-width section of its own (the player strip) that gets the tone of the section after it.
 */
type PageSection = SectionLink &
  ({ render: () => ReactNode; band?: never } | { band: (next: SectionTone) => ReactNode })

export default async function TeamPage({ params }: PageProps<'/tymy/[slug]'>) {
  const { slug } = await params
  const team = await loadTeam(slug)
  if (!team) notFound()

  const adult = isAdultTeam(slug)
  const scores = recordsScores(slug)
  const [standings, season, currentSeason, results, upcoming, roster, staff, galleries] =
    await Promise.all([
      settle(getStandings(slug)),
      settle(getCurrentTeamSeason(slug)),
      settle(getCurrentSeason()),
      // Every match that is no longer upcoming, with its status, as on /zapasy.
      settle(getPastMatches(slug)),
      // Matches awaiting their report („čeká na zápis") are never upcoming.
      settle(getUpcoming({ teamSlug: slug, limit: MATCH_LIMIT })),
      // Youth players are never loaded (CLAUDE.md, privacy): their names cannot reach the page.
      adult ? settle(getRoster(slug)) : null,
      settle(getStaff(slug)),
      // Only for the „Fotogalerie" button: without an album (or when loading fails) it stays away.
      settle(getGalleries({ team: slug })),
    ])
  const gallery =
    galleries.ok && galleries.value.length > 0 ? `/galerie?tym=${encodeURIComponent(slug)}` : null

  const competition = teamCompetitionLabel(slug)
  // A team without a `team_seasons` row this season plays no league matches (předpřípravka
  // plays tournaments): no match strip, no Zápasy section and no links to /zapasy. When the
  // row failed to load, the match sections stay and show their own states.
  const playsLeague = !season.ok || season.value !== null
  const seasonName = season.ok
    ? (season.value?.season ?? (currentSeason.ok ? currentSeason.value : null))
    : null
  const training = trainingParts(slug)
  const programme = playsLeague ? `/zapasy?tym=${encodeURIComponent(slug)}` : null
  const past = results.ok ? results.value : []
  const recent = past.slice(0, MATCH_LIMIT)
  const next = upcoming.ok ? upcoming.value : []

  // Facts under the H1: the table position (teams with a table), the record and the form (only
  // Muži and Dorost, `showsTeamForm`) and the training slot.
  const withForm = scores && showsTeamForm(slug)
  const ours = standings.ok ? standings.value?.rows.find((row) => row.ours) : undefined
  const record = ours && withForm ? teamRecord(ours) : null
  const facts: TeamFact[] = [
    ...(ours?.rank != null
      ? [{ label: 'Tabulka', value: `${ours.rank}. místo`, detail: pointsLabel(ours.points) }]
      : []),
    ...(record ? [{ label: 'Bilance', value: record, detail: 'výhry / remízy / prohry' }] : []),
    ...(training ? [{ label: 'Tréninky', value: training.shortDays, detail: training.time }] : []),
  ]
  // The last five played matches; matches awaiting their report never count.
  const form = withForm ? teamForm(past) : []

  const sections: PageSection[] = []

  // Přípravky play without a table; a team that keeps scores gets the panel even when the table
  // is not out yet or failed to load.
  if (!standings.ok || standings.value || scores) {
    sections.push({
      id: 'tabulka',
      label: 'Tabulka',
      render: () => (
        <TeamStandings
          id="tabulka"
          standings={standings}
          competition={competition}
          season={seasonName}
        />
      ),
    })
  }

  if (programme) {
    sections.push({
      id: 'zapasy',
      label: 'Zápasy',
      render: () => (
        <>
          <SectionHeading
            id="zapasy-nadpis"
            eyebrow="Zápasy"
            title="Program"
            accent={scores ? 'a výsledky.' : 'a odehrané zápasy.'}
            link={{ href: programme, label: 'Celý rozpis' }}
          />
          <div className="mt-8">
            {results.ok && upcoming.ok ? (
              <div className="flex flex-col gap-12 md:gap-16">
                <MatchGroup
                  id="dalsi-zapasy"
                  title="Další zápasy"
                  matches={next}
                  empty={{
                    title: 'Další zápasy zatím nejsou v rozpisu',
                    text: 'Doplníme je, jakmile je svaz zveřejní.',
                  }}
                />
                <MatchGroup
                  id="posledni-zapasy"
                  // Played, awaiting the report or undocumented: each card shows its status.
                  title="Poslední zápasy"
                  matches={recent}
                  empty={{
                    title: 'Zatím nemáme odehraný zápas',
                    text: scores
                      ? 'Výsledky doplníme hned po prvním utkání sezóny.'
                      : 'Odehrané zápasy se tady objeví po prvním utkání sezóny.',
                  }}
                />
              </div>
            ) : (
              <ErrorState />
            )}
          </div>
        </>
      ),
    })
  }

  if (roster) {
    // Only teams that show player names get here (Muži): the strip and the season numbers.
    const players = roster.ok && roster.value && roster.value.length > 0 ? roster.value : null
    sections.push({
      id: 'soupiska',
      label: 'Soupiska',
      band: (next) => (
        <PlayerStrip
          id="soupiska"
          titleId="soupiska-nadpis"
          eyebrow="Soupiska"
          title="Hráči"
          accent="sezóny."
          lead="Seřazení podle počtu odehraných zápasů."
          label={`Hráči týmu ${team.name}`}
          players={players}
          state={
            roster.ok ? (
              <EmptyState onDark title="Soupiska zatím není doplněná">
                Hráče doplníme, jakmile je svaz zveřejní.
              </EmptyState>
            ) : (
              <ErrorState onDark />
            )
          }
          next={next}
        />
      ),
    })

    if (players) {
      sections.push({
        id: 'statistiky',
        label: 'Statistiky',
        render: () => (
          <>
            <SectionHeading
              id="statistiky-nadpis"
              eyebrow={seasonName ? `Sezóna ${seasonName}` : 'Aktuální sezóna'}
              title="Statistiky"
              accent="sezóny."
              lead="Přepni metriku a porovnej hráče. Čísla jsou ze svazové evidence zápasů."
            />
            <div className="mt-8">
              <SeasonStats players={players} season={seasonName} />
            </div>
          </>
        ),
      })
    }
  }

  sections.push({
    id: 'realizacni-tym',
    label: 'Realizační tým',
    render: () => (
      <>
        <SectionHeading
          id="realizacni-tym-nadpis"
          eyebrow="Realizační tým"
          title="Trenéři"
          accent="a vedení týmu."
        />
        <div className="mt-8">
          {!staff.ok ? (
            <ErrorState />
          ) : staff.value.length > 0 ? (
            <StaffList staff={staff.value} />
          ) : (
            <EmptyState title="Realizační tým zatím není doplněný" action={<ClubContactActions />}>
              {staffEmptyText}
            </EmptyState>
          )}
        </div>
      </>
    ),
  })

  sections.push({
    id: 'treninky',
    label: 'Tréninky',
    render: () => <TeamTrainings id="treninky" training={training} youth={!adult} />,
  })

  // White and sand-100 alternate over the regular sections; a band keeps its own surface.
  let regular = 0
  const tones = sections.map((section): SectionTone | null =>
    section.band ? null : regular++ % 2 === 0 ? 'white' : 'sand',
  )

  return (
    <>
      <JsonLd
        data={[
          teamJsonLd({ name: team.name, path: teamPath(team.slug) }, SITE_URL),
          breadcrumbJsonLd(
            [
              { name: 'Týmy', path: '/tymy' },
              { name: team.name, path: teamPath(team.slug) },
            ],
            SITE_URL,
          ),
        ]}
      />
      <TeamHero
        slug={slug}
        name={team.name}
        photo={team.hero_image_url || null}
        competition={competition}
        category={teamCategory(slug)}
        season={seasonName}
        facts={facts}
        form={form}
        matches={
          programme
            ? { last: past[0] ?? null, next: next[0] ?? null, programme }
            : { note: `${team.name} hraje turnaje. Termíny dostanete od trenéra.` }
        }
        recordsScores={scores}
        gallery={gallery}
      />
      {/* The navigation stays sticky (from 768 px) while the sections scroll under it. */}
      <div>
        <TeamSectionNav
          sections={sections.map(({ id, label }) => ({ id, label }))}
          programme={programme}
        />
        {sections.map((section, index) =>
          section.band ? (
            <Fragment key={section.id}>{section.band(tones[index + 1] ?? 'white')}</Fragment>
          ) : (
            <TeamSection key={section.id} id={section.id} tone={tones[index] ?? 'white'}>
              {section.render()}
            </TeamSection>
          ),
        )}
      </div>
    </>
  )
}
