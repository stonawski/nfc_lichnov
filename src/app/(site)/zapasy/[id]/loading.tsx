import { Container } from '@/components/ui/container'
import { PageLoading, Skeleton } from '@/components/ui/data-state'

/** While a match loads: the hero card and the facts panel as skeletons. */
export default function MatchLoading() {
  return (
    <PageLoading>
      <Container className="pt-12 pb-16 md:pt-16 md:pb-24">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_344px] lg:gap-6">
          <Skeleton shape="card" count={1} cardClassName="h-96" />
          <Skeleton shape="card" count={1} cardClassName="h-96" />
        </div>
      </Container>
    </PageLoading>
  )
}
