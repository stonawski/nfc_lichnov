import { newsGridClass } from '@/components/news/news-card'
import { Container } from '@/components/ui/container'
import { PageLoading, Skeleton } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'

/** While the list loads: the hero, the lead card and card-shaped skeletons (DESIGN.md v2, 7). */
export default function NewsLoading() {
  return (
    <PageLoading>
      <PageHeader eyebrow="Klubový deník" title="Co se děje" accent="v klubu." />
      <Container className="pb-16 md:pb-24">
        <Skeleton shape="card" count={1} cardClassName="h-76 lg:h-120" />
        <Skeleton shape="card" count={3} cardClassName="h-96" className={`mt-8 ${newsGridClass}`} />
      </Container>
    </PageLoading>
  )
}
