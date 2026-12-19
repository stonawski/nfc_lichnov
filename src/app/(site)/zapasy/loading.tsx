import { matchGridClass } from '@/components/matches/match-list'
import { Container } from '@/components/ui/container'
import { PageLoading, Skeleton } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'

/** While the season loads: the hero and card-shaped skeletons (DESIGN.md v2, 7, Načítání). */
export default function MatchesLoading() {
  return (
    <PageLoading>
      <PageHeader eyebrow="Zápasy" title="Program" accent="a výsledky." />
      <Container className="pb-16 md:pb-24">
        <Skeleton shape="card" count={1} cardClassName="h-80" />
        <Skeleton
          shape="card"
          count={3}
          cardClassName="h-72"
          className={`mt-8 ${matchGridClass}`}
        />
      </Container>
    </PageLoading>
  )
}
