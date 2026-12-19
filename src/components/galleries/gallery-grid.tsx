import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { cx } from '@/lib/cx'
import type { GallerySummary } from '@/lib/galleries'
import { formatEventDate, galleryHref, isClubGalleryMedia, photoCount } from '@/lib/gallery-view'
import { bindShortWords } from '@/lib/typography'

const FIELD_PHOTO = '/hero-lichnov-field.webp'

/** Album grid (DESIGN.md v2, 6.1): 1 / 2 (768 px) / 3 (1024 px) columns, gap 16 / 24 px. */
export const albumGridClass = 'grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6'

/** Card heights (DESIGN.md v2, 7, Galerie): main album 440 / 520 / 592 px, others 304 / 336 px. */
export const albumHeightClass = {
  featured: 'min-h-110 sm:min-h-130 lg:min-h-148',
  regular: 'min-h-76 sm:min-h-84',
}

const zoomClass =
  'motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out motion-safe:group-hover:scale-[1.02]'

type AlbumPreviewProps = {
  /** Up to three photos side by side; none shows the field photo. */
  photos: string[]
  sizes: string
  preload: boolean
}

/**
 * The photos of an album card as an accordion (DESIGN.md v2, 7, Galerie): from 640 px the photo
 * under the pointer, or the first one while the card has keyboard focus, widens to flex 3.25 in
 * 420 ms and shows its number in the corner. Without a photo: the field photo on brand-900 at
 * 55 % (5.2), never a grey box. Decorative: the title says what the album is.
 */
function AlbumPreview({ photos, sizes, preload }: AlbumPreviewProps) {
  const loading = preload ? ({ loading: 'eager', fetchPriority: 'high' } as const) : {}

  if (photos.length === 0) {
    return (
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-900">
        <Image
          src={FIELD_PHOTO}
          alt=""
          fill
          sizes={sizes}
          {...loading}
          className={cx(
            'object-cover object-[66%_center] opacity-55 brightness-108 contrast-92 saturate-82',
            zoomClass,
          )}
        />
      </span>
    )
  }

  const many = photos.length > 1
  return (
    <span aria-hidden="true" className="absolute inset-0 -z-10 flex bg-brand-900">
      {photos.map((src, index) => (
        <span
          key={src}
          className={cx(
            'group/photo relative min-w-0 flex-1 overflow-hidden',
            many &&
              'motion-safe:transition-[flex-grow] motion-safe:duration-420 motion-safe:ease-out sm:group-focus-visible:first:flex-[3.25] sm:hover:flex-[3.25]',
          )}
        >
          <Image
            src={src}
            alt=""
            fill
            sizes={sizes}
            unoptimized={!isClubGalleryMedia(src)}
            {...(index === 0 ? loading : {})}
            className={cx('object-cover', !many && zoomClass)}
          />
          {many && (
            <span className="absolute top-3 left-3 hidden rounded-full bg-brand-900 px-2 py-1 type-meta text-white tabular-nums opacity-0 group-hover/photo:opacity-100 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-out sm:block">
              {String(index + 1).padStart(2, '0')}
            </span>
          )}
        </span>
      ))}
    </span>
  )
}

/**
 * `sizes` of the card photos. One photo fills the card. With two or three, each sits in a narrow,
 * tall slot (a third of the card, 62 % while widened) and `object-cover` scales a landscape photo
 * to the card height, so the file must be about 1.5 times the card height wide: regular cards are
 * 304 / 336 px tall, the main album 440 / 520 / 592 px.
 */
function previewSizes(count: number, featured: boolean): string {
  if (count > 1) {
    return featured ? '(min-width: 1024px) 896px, (min-width: 768px) 784px, 672px' : '512px'
  }
  return featured
    ? '(min-width: 1280px) 784px, (min-width: 1024px) 64vw, 100vw'
    : '(min-width: 1280px) 384px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw'
}

type AlbumCardProps = {
  gallery: GallerySummary
  /** The main album: two grid rows, the title in the H2 look. */
  featured?: boolean
  /** Level of the title in the page outline. */
  headingLevel?: 2 | 3
  /** Above the fold: load the photo eagerly. */
  preload?: boolean
  className?: string
}

/**
 * Album card (DESIGN.md v2, 7, Galerie): the whole card links to the album. brand-900 surface,
 * radius xl (lg below 640 px), shadow-sm and shadow-soft on hover. At the bottom, on the brand-900
 * veil anchored to the text (5.3, at least 82 %): date and photo count (meta on-dark-muted, a
 * brand-500 dot between them), the title in white and a 44 px round arrow. The title comes first
 * in the markup, so the link is named by it; the meta row shows above it.
 */
export function AlbumCard({
  gallery,
  featured = false,
  headingLevel = 3,
  preload = false,
  className,
}: AlbumCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const date = formatEventDate(gallery.eventDate)
  const photos = gallery.previewImages
  const perex = featured ? gallery.description : null

  return (
    <Link
      href={galleryHref(gallery)}
      className={cx(
        'group relative isolate flex w-full flex-col justify-end overflow-hidden rounded-lg bg-brand-900 text-white shadow-sm sm:rounded-xl',
        'hover:shadow-soft motion-safe:transition-shadow motion-safe:duration-200 motion-safe:ease-out',
        featured ? albumHeightClass.featured : albumHeightClass.regular,
        className,
      )}
    >
      <AlbumPreview
        photos={photos}
        preload={preload}
        sizes={previewSizes(photos.length, featured)}
      />

      <span
        className={cx(
          'photo-scrim flex items-end justify-between gap-5 p-5 sm:p-6',
          featured ? '[--scrim-fade:128px] lg:p-8' : '[--scrim-fade:96px]',
        )}
      >
        <span className="flex min-w-0 flex-col-reverse">
          <span className="mt-2 block">
            <Heading
              className={cx(
                'text-balance break-words',
                featured ? 'type-h2' : 'line-clamp-3 type-h3',
              )}
            >
              {bindShortWords(gallery.title)}
            </Heading>
            {perex && (
              <span className="mt-3 line-clamp-2 block max-w-[42rem] type-body text-white">
                {perex}
              </span>
            )}
          </span>
          <span className="flex flex-wrap items-center gap-x-2 type-meta text-on-dark-muted tabular-nums">
            {date && gallery.eventDate && (
              <>
                <time dateTime={gallery.eventDate}>{date}</time>
                <span aria-hidden="true" className="size-1 rounded-full bg-brand-500" />
              </>
            )}
            <span>{photoCount(gallery.photoCount)}</span>
          </span>
        </span>
        <span
          aria-hidden="true"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10"
        >
          <ArrowUpRight
            size={20}
            className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
          />
        </span>
      </span>
    </Link>
  )
}

/**
 * Where the main album sits: across both columns from 768 px, and from 1024 px two columns and,
 * when at least two albums follow, two rows (they fill the third column next to it).
 */
function featuredSpan(rest: number): string {
  if (rest === 0) return 'md:col-span-2 lg:col-span-3'
  if (rest === 1) return 'md:col-span-2 lg:col-span-2'
  return 'md:col-span-2 lg:col-span-2 lg:row-span-2'
}

type GalleryGridProps = {
  galleries: GallerySummary[]
  /** The first album is the main one (/galerie). */
  featureFirst?: boolean
  headingLevel?: 2 | 3
  /** Preload the first photo (the grid opens the page). */
  preloadFirst?: boolean
  className?: string
}

/** Album cards in the card grid. */
export function GalleryGrid({
  galleries,
  featureFirst = false,
  headingLevel = 3,
  preloadFirst = false,
  className,
}: GalleryGridProps) {
  const rest = featureFirst ? galleries.length - 1 : galleries.length

  return (
    <ul className={cx(albumGridClass, className)}>
      {galleries.map((gallery, index) => {
        const featured = featureFirst && index === 0
        // With the main album across the row, an odd album out at 768 px takes the whole row.
        const lastOdd = featureFirst && index === galleries.length - 1 && rest % 2 === 1
        return (
          <li
            key={gallery.id}
            className={cx(
              'flex',
              featured && featuredSpan(rest),
              lastOdd && !featured && 'md:col-span-2 lg:col-span-1',
            )}
          >
            <AlbumCard
              gallery={gallery}
              featured={featured}
              headingLevel={headingLevel}
              preload={preloadFirst && index === 0}
            />
          </li>
        )
      })}
    </ul>
  )
}
