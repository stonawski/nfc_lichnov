import { Container } from '@/components/container'
import { SectionHeader } from '@/components/section-header'
import { TeamGrid } from '@/components/teams/team-grid'
import { type HomeTeamTile, getHomeTeams } from '@/lib/teams'

const TITLE_ID = 'nase-tymy'

/** „Naše týmy": active teams by sort order. */
export async function HomeTeams() {
  let teams: HomeTeamTile[] = []
  try {
    teams = await getHomeTeams()
  } catch (error) {
    console.error(error)
  }
  if (teams.length === 0) return null

  return (
    <section aria-labelledby={TITLE_ID} className="py-16 md:py-24">
      <Container>
        <SectionHeader id={TITLE_ID} title="Naše týmy" />
        <TeamGrid teams={teams} className="mt-6 md:mt-8" />
      </Container>
    </section>
  )
}
