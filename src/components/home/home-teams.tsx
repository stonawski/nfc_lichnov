import type { ReactNode } from 'react'

import { TeamGrid } from '@/components/teams/team-grid'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { SectionHeading } from '@/components/ui/section-heading'
import { loadOrNull } from '@/lib/load-or-null'
import { getCurrentSeason } from '@/lib/matches'
import { type HomeTeamTile, getHomeTeams } from '@/lib/teams'

const TITLE_ID = 'nase-tymy'

function Section({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-sand-100 py-16 md:py-24">
      <Container>
        <SectionHeading
          id={TITLE_ID}
          eyebrow="Naše týmy"
          title="Od přípravek"
          accent="po muže."
          link={{ href: '/tymy', label: 'Všechny týmy' }}
        />
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  )
}

export function HomeTeamsSkeleton() {
  return (
    <Section>
      <Skeleton
        shape="card"
        count={3}
        cardClassName="h-58"
        className="md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
      />
    </Section>
  )
}

/**
 * „Naše týmy" on the home page and /klub: the v2 heading and the team cards. Without the season
 * the cards keep the category alone in their eyebrow.
 */
export async function HomeTeamsSection() {
  let teams: HomeTeamTile[]
  const seasonLoad = loadOrNull(getCurrentSeason)
  try {
    teams = await getHomeTeams()
  } catch (error) {
    console.error(error)
    return (
      <Section>
        <ErrorState />
      </Section>
    )
  }

  const season = await seasonLoad
  return (
    <Section>
      {teams.length > 0 ? (
        <TeamGrid teams={teams} season={season} />
      ) : (
        <EmptyState title="Týmy právě chystáme">Seznam týmů doplníme na začátku sezóny.</EmptyState>
      )}
    </Section>
  )
}
