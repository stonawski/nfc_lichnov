import { Container } from '@/components/ui/container'
import { PageLoading, Skeleton } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'

/** While the teams load: the hero of /tymy and card-shaped skeletons (DESIGN.md v2, 7). */
export default function TeamsLoading() {
  return (
    <PageLoading>
      <PageHeader
        eyebrow="Týmy"
        title="Od předpřípravky"
        accent="po muže."
        lead="Vyber tým a podívej se na jeho zápasy, tabulku, tréninky a trenéry."
      />
      <Container className="pb-16 md:pb-24">
        <Skeleton
          shape="card"
          count={6}
          cardClassName="h-58"
          className="md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        />
      </Container>
    </PageLoading>
  )
}
