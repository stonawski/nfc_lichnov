import { Mail } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'

import { ClubSection } from '@/components/club/club-section'
import { DarkPanel } from '@/components/club/dark-panel'
import { hasRecords, RecordCards, recordGridClass } from '@/components/club/record-cards'
import { Timeline } from '@/components/club/timeline'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { HeroFacts, PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { club, clubEmailHref } from '@/config/club'
import { clubLeads, clubMilestones, historyFacts, memoriesCall } from '@/content/club'
import { getClubPlayerStats, getClubSeasons } from '@/lib/club'
import { clubRecords } from '@/lib/club-view'
import { loadOrNull } from '@/lib/load-or-null'

// The record cards come from Supabase (club_seasons, club_player_stats); the full tables are on
// /klub/statistiky.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Historie klubu',
  alternates: { canonical: '/klub/historie' },
  description:
    'Historie NFC Lichnov od založení v roce 1963: milníky klubu, vznik NFC, travnaté hřiště a rekordy hráčů.',
}

const MILESTONES_ID = 'milniky'
const RECORDS_ID = 'v-cislech'
const MEMORIES_ID = 'vzpominky'

async function Records() {
  const [players, seasons] = await Promise.all([
    loadOrNull(getClubPlayerStats),
    loadOrNull(getClubSeasons),
  ])
  if (players === null || seasons === null) return <ErrorState />

  const records = clubRecords(players, seasons)
  if (!hasRecords(records)) {
    return (
      <EmptyState title="Rekordy chystáme">
        Rekordy hráčů a ročníků se tady objeví, jakmile je klub zapíše.
      </EmptyState>
    )
  }
  return <RecordCards records={records} />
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

      <ClubSection id={RECORDS_ID} tone="sand">
        <SectionHeading
          id={RECORDS_ID}
          eyebrow="Klubové statistiky"
          title="Historie"
          accent="v číslech."
          lead="Rekordy hráčů a ročníky mužů. Celé pořadí hráčů, postupy, sestupy a všechny ročníky najdete ve statistikách."
          link={{ href: '/klub/statistiky', label: 'Klubové statistiky' }}
        />
        <div className="mt-8">
          <Suspense fallback={<Skeleton shape="card" count={3} className={recordGridClass} />}>
            <Records />
          </Suspense>
        </div>
      </ClubSection>

      <ClubSection id={MEMORIES_ID} tone="white">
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
      </ClubSection>
    </>
  )
}
