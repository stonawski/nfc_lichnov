import Image from 'next/image'

import { cx } from '@/lib/cx'
import { isClubNewsMedia } from '@/lib/news-view'

const FIELD_PHOTO = '/hero-lichnov-field.webp'

type NewsPhotoProps = {
  /** `news.cover_image`; null shows the field photo. */
  src: string | null
  sizes: string
  /** Above the fold: load eagerly with a high priority. */
  preload?: boolean
  /** Zoom 1.02 when the surrounding `group` is hovered (DESIGN.md v2, 5.2). */
  zoom?: boolean
  /** Opacity of the field photo on brand-900 when there is no cover (35 to 70 %, 5.2). */
  fallbackClassName?: string
}

/**
 * The cover of a post, filling its positioned parent. Without a cover: the Lichnov field photo
 * on brand-900 (DESIGN.md v2, 5.2), never a grey box. Decorative: the title says what it is.
 */
export function NewsPhoto({
  src,
  sizes,
  preload = false,
  zoom = false,
  fallbackClassName = 'opacity-55',
}: NewsPhotoProps) {
  const zoomClass =
    zoom &&
    'motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out motion-safe:group-hover:scale-[1.02]'
  const loading = preload ? ({ loading: 'eager', fetchPriority: 'high' } as const) : {}

  if (src) {
    return (
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        unoptimized={!isClubNewsMedia(src)}
        {...loading}
        className={cx('object-cover', zoomClass)}
      />
    )
  }

  return (
    <span aria-hidden="true" className="absolute inset-0 bg-brand-900">
      <Image
        src={FIELD_PHOTO}
        alt=""
        fill
        sizes={sizes}
        {...loading}
        className={cx(
          'object-cover object-[66%_center] brightness-108 contrast-92 saturate-82',
          fallbackClassName,
          zoomClass,
        )}
      />
    </span>
  )
}
