import type { Metadata } from 'next'

import { Container } from '@/components/container'
import { PageHeader } from '@/components/page-header'
import { TeamGrid } from '@/components/teams/team-grid'
import { type HomeTeamTile, getHomeTeams } from '@/lib/teams'

export const metadata: Metadata = {
  title: 'Týmy',
  description: 'Týmy NFC Lichnov od předpřípravky po muže: zápasy, tabulky a tréninky.',
}

async function loadTeams(): Promise<HomeTeamTile[] | null> {
  try {
    return await getHomeTeams()
  } catch (error) {
    console.error(error)
    return null
  }
}

export default async function TeamsPage() {
  const teams = await loadTeams()

  return (
    <>
      <PageHeader title="Týmy" lead="Od předpřípravky po muže. Šest týmů, jedno hřiště." />
      <Container className="pb-16 md:pb-24">
        {teams === null ? <p>Týmy se teď nepodařilo načíst.</p> : <TeamGrid teams={teams} />}
      </Container>
    </>
  )
}
