import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'

import { ClubSection } from '@/components/club/club-section'
import { DarkPanel } from '@/components/club/dark-panel'
import { PlayerStats } from '@/components/club/player-stats'
import { hasRecords, RecordCards, recordGridClass } from '@/components/club/record-cards'
import { SeasonTurns } from '@/components/club/season-turns'
import { SeasonsTable } from '@/components/club/seasons-table'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { clubLeads, historyCall } from '@/content/club'
import { getClubPlayerStats, getClubSeasons } from '@/lib/club'
import { clubRecords, seasonTurns } from '@/lib/club-view'
import { loadOrNull } from '@/lib/load-or-null'
import { pluralForm, type PluralForms } from '@/lib/plural'

// Records, „Minuty pravdy" and the player table come from Supabase (club_seasons,
// club_player_stats), cached for an hour in src/lib/club.ts.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Klubové statistiky',
  alternates: { canonical: '/klub/statistiky' },
  description:
    'Statistiky NFC Lichnov: rekordy hráčů, góly a zápasy všech hráčů, postupy a sestupy a všechny ročníky mužů od roku 1964.',
}

const RECORDS_ID = 'rekordy'
const PLAYERS_ID = 'hraci'
const TURNS_ID = 'postupy-a-sestupy'
const SEASONS_ID = 'minuty-pravdy'
const HISTORY_ID = 'pribeh-klubu'

const PROMOTION_FORMS: PluralForms = ['postup', 'postupy', 'postupů']
const RELEGATION_FORMS: PluralForms = ['sestup', 'sestupy', 'sestupů']

/** "8 postupů" with a no-break space, so the number never ends a line. */
function count(value: number, forms: PluralForms): string {
  return `${value} ${pluralForm(value, forms)}`
}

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

async function Players() {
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

function TurnsHeading({ lead }: { lead?: string }) {
  return (
    <SectionHeading
      id={TURNS_ID}
      eyebrow="Postupy a sestupy"
      title="Zlomové"
      accent="sezóny."
      lead={lead}
    />
  )
}

async function Turns() {
  const seasons = await loadOrNull(getClubSeasons)
  if (seasons === null) {
    return (
      <>
        <TurnsHeading />
        <ErrorState className="mt-8" />
      </>
    )
  }

  const { turns, promotions, relegations } = seasonTurns(seasons)
  if (turns.length === 0) {
    return (
      <>
        <TurnsHeading />
        <EmptyState title="Zatím bez změny soutěže" className="mt-8">
          Postupy a sestupy se tady objeví, jakmile je klub u ročníků zapíše.
        </EmptyState>
      </>
    )
  }
  return (
    <>
      <TurnsHeading
        lead={`Ročníky, po kterých muži hráli jinou soutěž: ${count(promotions, PROMOTION_FORMS)} a ${count(relegations, RELEGATION_FORMS)}.`}
      />
      <div className="mt-8">
        <SeasonTurns turns={turns} />
      </div>
    </>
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

export default function ClubStatsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Klubové statistiky"
        title="Historie"
        accent="v číslech."
        lead={clubLeads.stats}
      />

      {/* No surface of its own: below 1024 px the hero photo runs on behind the record cards. */}
      <Container as="section" aria-labelledby={RECORDS_ID} className="pb-16 md:pb-24">
        <h2 id={RECORDS_ID} className="sr-only">
          Rekordy klubu
        </h2>
        <Suspense fallback={<Skeleton shape="card" count={3} className={recordGridClass} />}>
          <Records />
        </Suspense>
      </Container>

      {/* White: the sort tabs' sand-100 segment group would vanish on a sand-100 section. */}
      <ClubSection id={PLAYERS_ID} tone="white">
        <SectionHeading
          id={PLAYERS_ID}
          eyebrow="Historické pořadí"
          title="Góly a zápasy"
          accent="všech hráčů."
          lead="Hráči v celé historii klubu podle gólů nebo zápasů. Jména hráčů mládeže na webu neuvádíme."
        />
        <div className="mt-8">
          <Suspense fallback={<Skeleton count={6} className="max-w-[760px]" />}>
            <Players />
          </Suspense>
        </div>
      </ClubSection>

      <ClubSection id={TURNS_ID} tone="sand">
        <Suspense
          fallback={
            <>
              <TurnsHeading />
              <Skeleton shape="card" count={3} className="mt-8 md:grid-cols-3" />
            </>
          }
        >
          <Turns />
        </Suspense>
      </ClubSection>

      <ClubSection id={SEASONS_ID} tone="white">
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
      </ClubSection>

      <ClubSection id={HISTORY_ID} tone="sand">
        <DarkPanel
          id={HISTORY_ID}
          eyebrow="Historie klubu"
          title={historyCall.title}
          accent={historyCall.accent}
          text={<p>{historyCall.text}</p>}
          actions={
            <ButtonLink href="/klub/historie" variant="on-dark" iconEnd={ArrowRight}>
              Historie klubu
            </ButtonLink>
          }
        />
      </ClubSection>
    </>
  )
}
