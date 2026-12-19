import { albumGridClass, albumHeightClass } from '@/components/galleries/gallery-grid'
import { Container } from '@/components/ui/container'
import { PageLoading, Skeleton } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'

/** While the albums load: the hero, the main album and card-shaped skeletons (DESIGN.md v2, 7). */
export default function GalleriesLoading() {
  return (
    <PageLoading>
      <PageHeader eyebrow="Fotogalerie" title="Klub očima" accent="fotografií." />
      <Container className="pb-16 md:pb-24">
        <Skeleton shape="card" count={1} cardClassName={albumHeightClass.featured} />
        <Skeleton
          shape="card"
          count={3}
          cardClassName={albumHeightClass.regular}
          className={`mt-4 lg:mt-6 ${albumGridClass}`}
        />
      </Container>
    </PageLoading>
  )
}
