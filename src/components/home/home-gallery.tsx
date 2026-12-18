import type { ReactNode } from 'react'

import { type MomentAlbum, GalleryMoment } from '@/components/home/gallery-moment'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { SectionHeading } from '@/components/ui/section-heading'
import { getGalleries } from '@/lib/galleries'
import { galleryHref, galleryMetaLine } from '@/lib/gallery-view'

const TITLE_ID = 'zivot-klubu'
/** Albums the arrows step through, newest first. */
const LIMIT = 8

/** Published albums with a cover, newest first. Null when loading fails. */
async function loadAlbums(): Promise<MomentAlbum[] | null> {
  try {
    return (await getGalleries())
      .filter((gallery) => gallery.coverImage)
      .slice(0, LIMIT)
      .map((gallery) => ({
        slug: gallery.slug,
        title: gallery.title,
        href: galleryHref(gallery),
        cover: gallery.coverImage as string,
        meta: galleryMetaLine(gallery.eventDate, gallery.photoCount),
      }))
  } catch (error) {
    console.error(error)
    return null
  }
}

/** Heading and a state box, for loading, empty and error. */
function Fallback({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-white py-16 md:py-24">
      <Container width="narrow">
        <SectionHeading
          id={TITLE_ID}
          eyebrow="Fotogalerie"
          title="Život klubu"
          accent="v obrazech."
          link={{ href: '/galerie', label: 'Fotogalerie' }}
        />
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  )
}

export function HomeGallerySkeleton() {
  return (
    <Fallback>
      <Skeleton shape="card" count={1} cardClassName="h-108" />
    </Fallback>
  )
}

/** Gallery moment on the home page, or its empty or error state. */
export async function HomeGallery() {
  const albums = await loadAlbums()
  if (!albums) {
    return (
      <Fallback>
        <ErrorState />
      </Fallback>
    )
  }
  if (albums.length === 0) {
    return (
      <Fallback>
        <EmptyState title="Fotky teprve přibudou">
          První alba ze zápasů a klubových akcí sem přidáme brzy.
        </EmptyState>
      </Fallback>
    )
  }

  return (
    <section aria-labelledby={TITLE_ID} className="bg-white py-16 md:py-24">
      <Container width="narrow">
        <GalleryMoment albums={albums} titleId={TITLE_ID} />
      </Container>
    </section>
  )
}
