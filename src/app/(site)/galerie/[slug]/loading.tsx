import { Container } from '@/components/ui/container'
import { PageLoading, Skeleton } from '@/components/ui/data-state'

/**
 * While an album loads: the dark hero surface and photo-shaped blocks in the columns, so the page
 * does not jump when the album arrives (DESIGN.md v2, 7, Načítání).
 */
export default function AlbumLoading() {
  return (
    <PageLoading>
      <div
        aria-hidden="true"
        className="-mt-21 min-h-120 bg-brand-900 sm:-mt-22 sm:min-h-132 lg:min-h-112"
      />
      <div className="bg-white">
        <Container className="py-12 md:py-16 lg:py-20">
          <Skeleton
            shape="card"
            count={6}
            // Photos keep radius lg at every width.
            cardClassName="sm:rounded-lg!"
            className="sm:grid-cols-2 lg:grid-cols-3"
          />
        </Container>
      </div>
    </PageLoading>
  )
}
