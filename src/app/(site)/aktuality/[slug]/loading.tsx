import { Container } from '@/components/ui/container'
import { PageLoading, Skeleton } from '@/components/ui/data-state'

/**
 * While a post loads: the dark hero surface and text-shaped rows in the reading column, so the
 * page does not jump when the article arrives (DESIGN.md v2, 7, Načítání).
 */
export default function ArticleLoading() {
  return (
    <PageLoading>
      <div
        aria-hidden="true"
        className="-mt-21 min-h-132 bg-brand-950 sm:-mt-22 sm:min-h-152 lg:min-h-172"
      />
      <div className="bg-white">
        <Container className="pt-14 pb-16 md:pt-20 md:pb-24">
          <Skeleton count={4} className="mx-auto max-w-[70ch] type-article" />
        </Container>
      </div>
    </PageLoading>
  )
}
