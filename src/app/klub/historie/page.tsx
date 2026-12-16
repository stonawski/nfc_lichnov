import type { Metadata } from 'next'

import { PlayerStats } from '@/components/club/player-stats'
import { SeasonsTable } from '@/components/club/seasons-table'
import { Timeline } from '@/components/club/timeline'
import { Container } from '@/components/container'
import { PageHeader } from '@/components/page-header'
import { SectionHeader } from '@/components/section-header'
import { club, clubEmailHref } from '@/config/club'
import { clubLeads, clubMilestones, memoriesCall } from '@/content/club'
import { getClubPlayerStats, getClubSeasons } from '@/lib/club'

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

/** The archive is optional: a failed load leaves its section with a short note. */
async function loadOrNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load()
  } catch (error) {
    console.error(error)
    return null
  }
}

export default async function HistoryPage() {
  const [seasons, players] = await Promise.all([
    loadOrNull(getClubSeasons),
    loadOrNull(getClubPlayerStats),
  ])
  // Newest first.
  const newest = seasons?.at(0)
  const oldest = seasons?.at(-1)

  return (
    <>
      <PageHeader eyebrow="Klub" title="Historie klubu" lead={clubLeads.history} />

      <Container as="section" aria-labelledby={MILESTONES_ID} className="pb-16 md:pb-24">
        <h2 id={MILESTONES_ID} className="sr-only">
          Milníky klubu
        </h2>
        <Timeline milestones={clubMilestones} className="md:mt-4" />
      </Container>

      <section aria-labelledby={SEASONS_ID} className="bg-paper-2 py-16 md:py-24">
        <Container>
          <SectionHeader id={SEASONS_ID} title="Minuty pravdy" />
          {seasons === null || !newest || !oldest ? (
            <p className="mt-6">Archiv sezón se teď nepodařilo načíst.</p>
          ) : (
            <>
              <p className="mt-3 text-body-lg">
                Ročníky mužů od {oldest.season} do {newest.season}, nejnovější nahoře.
              </p>
              <div className="mt-8">
                <SeasonsTable seasons={seasons} labelledBy={SEASONS_ID} />
              </div>
            </>
          )}
        </Container>
      </section>

      <section aria-labelledby={PLAYERS_ID} className="py-16 md:py-24">
        <Container>
          <SectionHeader id={PLAYERS_ID} title="Historičtí střelci" />
          <div className="mt-6 md:mt-8">
            {players === null || players.length === 0 ? (
              <p>Statistiky hráčů se teď nepodařilo načíst.</p>
            ) : (
              <PlayerStats players={players} />
            )}
          </div>
        </Container>
      </section>

      <Container className="pb-16 md:pb-24">
        <p className="max-w-[60ch] border-t border-line pt-10 text-body-lg">
          {memoriesCall.before}{' '}
          <a
            href={clubEmailHref}
            className="underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current"
          >
            {club.email}
          </a>
          {memoriesCall.after}
        </p>
      </Container>
    </>
  )
}
