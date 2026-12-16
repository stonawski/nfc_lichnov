import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { PhotoFallback } from '@/components/photo-fallback'
import { cx } from '@/lib/cx'

type PhotoTileProps = {
  href: string
  /** Photo URL, or null for the forest fallback. */
  image: string | null
  sizes: string
  /** Above the fold: load the photo eagerly. */
  preload?: boolean
  /** For photos outside `images.remotePatterns`. */
  unoptimized?: boolean
  /** Crop, such as `aspect-[4/3]`. */
  className?: string
  /** The text block (with `tile-scrim`) and any decoration over the photo. */
  children: ReactNode
}

/**
 * Photo tile frame (DESIGN.md section 6, Dlaždice článku / týmu): the photo or the forest
 * fallback behind the content, scale 1.02 on hover in 300 ms. The whole tile is the link.
 * News, team and gallery tiles fill it with their own text block.
 */
export function PhotoTile({
  href,
  image,
  sizes,
  preload,
  unoptimized,
  className,
  children,
}: PhotoTileProps) {
  return (
    <Link
      href={href}
      className={cx(
        'group relative isolate flex flex-col justify-end overflow-hidden bg-forest text-paper',
        className,
      )}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes={sizes}
          preload={preload}
          unoptimized={unoptimized}
          className="-z-10 object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-brand motion-safe:group-hover:scale-[1.02]"
        />
      ) : (
        <PhotoFallback className="-z-10" />
      )}
      {children}
    </Link>
  )
}
