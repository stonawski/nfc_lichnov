import { club } from '@/config/club'
import { getGalleryBySlug } from '@/lib/galleries'
import { galleryMetaLine } from '@/lib/gallery-view'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og'

/** Share image of an album: the v2 card with the cover photo, date and photo count. */
export const alt = `Fotogalerie ${club.shortName}`
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE
export const revalidate = 300

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const gallery = await getGalleryBySlug((await params).slug)
  if (!gallery) return new Response('Not found', { status: 404 })

  return renderOgCard({
    eyebrow: gallery.team?.active ? `Fotogalerie · ${gallery.team.name}` : 'Fotogalerie',
    title: gallery.title,
    meta: galleryMetaLine(gallery.eventDate, gallery.photoCount),
    photo: gallery.coverImage,
  })
}
