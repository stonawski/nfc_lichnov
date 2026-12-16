import { PhotoTile } from '@/components/photo-tile'
import { cx } from '@/lib/cx'
import type { GallerySummary } from '@/lib/galleries'
import { formatEventDate, galleryHref, isClubGalleryMedia, photoCount } from '@/lib/gallery-view'

type GalleryTileProps = {
  gallery: GallerySummary
  /** Level of the title in the page outline. */
  headingLevel: 2 | 3
  /** Above the fold: load the cover eagerly. */
  preload?: boolean
}

/**
 * Gallery tile (DESIGN.md section 6, Dlaždice): 4:3 cover or the forest fallback, ink under the
 * text, title in display-md paper, then the event date and the photo count in small paper 80 %.
 * The whole tile links to the gallery.
 */
function GalleryTile({ gallery, headingLevel, preload }: GalleryTileProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const date = formatEventDate(gallery.eventDate)

  return (
    <PhotoTile
      href={galleryHref(gallery)}
      image={gallery.coverImage}
      sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
      preload={preload}
      unoptimized={gallery.coverImage ? !isClubGalleryMedia(gallery.coverImage) : undefined}
      className="aspect-[4/3]"
    >
      <div className="tile-scrim flex flex-col gap-1 p-5 [--scrim-fade:64px] md:p-6">
        <Heading className="text-display-md text-balance">{gallery.title}</Heading>
        <p className="text-small text-paper/80">
          {date && gallery.eventDate && (
            <>
              <time dateTime={gallery.eventDate}>{date}</time>
              {' · '}
            </>
          )}
          {photoCount(gallery.photoCount)}
        </p>
      </div>
    </PhotoTile>
  )
}

type GalleryGridProps = {
  galleries: GallerySummary[]
  headingLevel?: 2 | 3
  /** Preload the first cover (the grid opens the page). */
  preloadFirst?: boolean
  className?: string
}

/** Gallery tiles, 3 columns desktop, 2 tablet, 1 mobile, 16px gap. */
export function GalleryGrid({
  galleries,
  headingLevel = 3,
  preloadFirst = false,
  className,
}: GalleryGridProps) {
  return (
    <ul className={cx('grid gap-4 md:grid-cols-2 lg:grid-cols-3', className)}>
      {galleries.map((gallery, index) => (
        <li key={gallery.id}>
          <GalleryTile
            gallery={gallery}
            headingLevel={headingLevel}
            preload={preloadFirst && index === 0}
          />
        </li>
      ))}
    </ul>
  )
}
