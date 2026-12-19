import { Mail } from 'lucide-react'
import type { Metadata } from 'next'
import { type ReactNode, Suspense } from 'react'

import { DarkPanel } from '@/components/club/dark-panel'
import { PlayerStats } from '@/components/club/player-stats'
import { SeasonsTable } from '@/components/club/seasons-table'
import { Timeline } from '@/components/club/timeline'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { HeroFacts, PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { club, clubEmailHref } from '@/config/club'
import { clubLeads, clubMilestones, historyFacts, memoriesCall } from '@/content/club'
import { getClubPlayerStats, getClubSeasons } from '@/lib/club'
import { cx } from '@/lib/cx'

// „Minuty pravdy" and the player records come from Supabase (club_seasons, club_player_stats).
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Historie klubu',
  description:
    'Historie NFC Lichnov od založení v roce 1963: milníky klubu, všechny zaznamenané ročníky mužů a nejlepší střelci.',
}

const MILESTONES_ID = 'milniky'
const SEASONS_ID = 'minuty-pravdy'
const PLAYERS_ID = 'historicti-strelci'
const MEMORIES_ID = 'vzpominky'

/** The archive is optional: a failed load leaves its section with the error state. */
async function loadOrNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load()
  } catch (error) {
    console.error(error)
    return null
  }
}

function Section({
  id,
  tone,
  children,
}: {
  id: string
  tone: 'white' | 'sand'
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className={cx('py-16 md:py-24', tone === 'white' ? 'bg-white' : 'bg-sand-100')}
    >
      <Container>{children}</Container>
    </section>
  )
}

function SeasonsHeading({ lead }: { lead?: string }) {
  return (
    <SectionHeading
      id={SEASONS_ID}
      eyebrow="Archiv mužů"
      title="Minuty"
      accent="pravdy."
      lead={lead}
    />
  )
}

async function Seasons() {
  const seasons = await loadOrNull(getClubSeasons)
  // Newest first.
  const newest = seasons?.at(0)
  const oldest = seasons?.at(-1)

  if (seasons === null) {
    return (
      <>
        <SeasonsHeading />
        <ErrorState className="mt-8" />
      </>
    )
  }
  if (!newest || !oldest) {
    return (
      <>
        <SeasonsHeading />
        <EmptyState title="Archiv ročníků chystáme" className="mt-8">
          Ročníky mužů se tady objeví, jakmile je klub zapíše.
        </EmptyState>
      </>
    )
  }
  return (
    <>
      <SeasonsHeading
        lead={`Ročníky mužů od ${oldest.season} do ${newest.season}, nejnovější nahoře.`}
      />
      <div className="mt-8">
        <SeasonsTable seasons={seasons} labelledBy={SEASONS_ID} />
      </div>
    </>
  )
}

async function Scorers() {
  const players = await loadOrNull(getClubPlayerStats)
  if (players === null) return <ErrorState />
  if (players.length === 0) {
    return (
      <EmptyState title="Statistiky hráčů chystáme">
        Góly a zápasy hráčů se tady objeví, jakmile je klub zapíše.
      </EmptyState>
    )
  }
  return <PlayerStats players={players} />
}

export default function HistoryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Historie klubu"
        title="Více než šedesát"
        accent="let fotbalu."
        lead={clubLeads.history}
      >
        <HeroFacts facts={[...historyFacts]} />
      </PageHeader>

      {/* No surface of its own: below 1024 px the hero photo runs on behind the first cards. */}
      <Container as="section" aria-labelledby={MILESTONES_ID} className="pb-16 md:pb-24">
        <h2 id={MILESTONES_ID} className="sr-only">
          Milníky klubu
        </h2>
        <Timeline milestones={clubMilestones} />
      </Container>

      <Section id={SEASONS_ID} tone="sand">
        <Suspense
          fallback={
            <>
              <SeasonsHeading />
              <Skeleton count={6} className="mt-8" />
            </>
          }
        >
          <Seasons />
        </Suspense>
      </Section>

      <Section id={PLAYERS_ID} tone="white">
        <SectionHeading
          id={PLAYERS_ID}
          eyebrow="Rekordy hráčů"
          title="Historičtí"
          accent="střelci."
          lead="Góly a zápasy hráčů v celé historii klubu. Jména hráčů mládeže na webu neuvádíme."
        />
        <div className="mt-8">
          <Suspense fallback={<Skeleton count={6} className="max-w-[760px]" />}>
            <Scorers />
          </Suspense>
        </div>
      </Section>

      <Section id={MEMORIES_ID} tone="sand">
        <DarkPanel
          id={MEMORIES_ID}
          eyebrow="Pro pamětníky"
          title={memoriesCall.title}
          accent={memoriesCall.accent}
          text={
            <p>
              {memoriesCall.before}{' '}
              <a
                href={clubEmailHref}
                className="font-bold text-white underline decoration-mint decoration-2 underline-offset-4 hover:text-mint focus-visible:outline-white"
              >
                {club.email}
              </a>
              {memoriesCall.after}
            </p>
          }
          actions={
            <ButtonLink href={clubEmailHref} variant="on-dark" iconStart={Mail}>
              Napsat e-mail
            </ButtonLink>
          }
        />
      </Section>
    </>
  )
}
