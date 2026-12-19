import type { Metadata } from 'next'

import { TeamGrid } from '@/components/teams/team-grid'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'
import { loadOrNull } from '@/lib/load-or-null'
import { getCurrentSeason } from '@/lib/matches'
import { type HomeTeamTile, getHomeTeams } from '@/lib/teams'

export const metadata: Metadata = {
  title: 'Týmy',
  description: 'Týmy NFC Lichnov od předpřípravky po muže: zápasy, tabulky a tréninky.',
  alternates: { canonical: '/tymy' },
}

async function loadTeams(): Promise<HomeTeamTile[] | null> {
  try {
    return await getHomeTeams()
  } catch (error) {
    console.error(error)
    return null
  }
}

/** The hero of /tymy; loading.tsx repeats it. */
function TeamsHeader() {
  return (
    <PageHeader
      eyebrow="Týmy"
      title="Od předpřípravky"
      accent="po muže."
      lead="Vyber tým a podívej se na jeho zápasy, tabulku, tréninky a trenéry."
    />
  )
}

export default async function TeamsPage() {
  // Without the season the cards keep the category alone in their eyebrow.
  const [teams, season] = await Promise.all([loadTeams(), loadOrNull(getCurrentSeason)])

  return (
    <>
      <TeamsHeader />
      <Container className="pb-16 md:pb-24">
        <h2 className="sr-only">Seznam týmů</h2>
        {teams === null ? (
          <ErrorState />
        ) : teams.length > 0 ? (
          <TeamGrid teams={teams} season={season} />
        ) : (
          <EmptyState title="Týmy právě chystáme">
            Seznam týmů doplníme na začátku sezóny.
          </EmptyState>
        )}
      </Container>
    </>
  )
}
