import Image from 'next/image'
import Link from 'next/link'

import { Chip } from '@/components/chip'
import { PublishedDate } from '@/components/news/published-date'
import { PhotoFallback } from '@/components/photo-fallback'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import type { NewsTeaser } from '@/lib/news'
import { articleHref } from '@/lib/news-view'

/**
 * Crop of the tile. 4:3 on mobile in every layout (DESIGN.md, Dlaždice); wider from 768px when
 * the tile spans the full width.
 */
export type NewsTileLayout = 'side' | 'wide' | 'lead'

const layouts: Record<NewsTileLayout, { crop: string; sizes: string }> = {
  /** Home page, next to the „Další aktuality" panel. */
  side: { crop: '', sizes: '(min-width: 1280px) 730px, (min-width: 1024px) 60vw, 100vw' },
  /** Home page without the panel. */
  wide: {
    crop: 'md:aspect-[16/9] lg:aspect-[21/9]',
    sizes: '(min-width: 1280px) 1200px, 100vw',
  },
  /** Newest post on the first page of /aktuality. */
  lead: { crop: 'md:aspect-[16/9]', sizes: '(min-width: 1280px) 1200px, 100vw' },
}

type NewsTileProps = {
  post: NewsTeaser
  layout?: NewsTileLayout
  /** Level of the title in the page outline. */
  headingLevel?: 2 | 3
  /** Above the fold: load the cover eagerly. */
  preload?: boolean
}

/**
 * DESIGN.md section 6 (Dlaždice článku): cover with ink under the text, category chip, title in
 * display-md paper, date small paper 80 %. The whole tile is the link.
 */
export function NewsTile({ post, layout = 'side', headingLevel = 3, preload }: NewsTileProps) {
  const { crop, sizes } = layouts[layout]
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <Link
      href={articleHref(post)}
      className={cx(
        'group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden bg-forest text-paper',
        crop,
      )}
    >
      {post.coverImage ? (
        <Image
          src={post.coverImage}
          alt=""
          fill
          sizes={sizes}
          preload={preload}
          className="-z-10 object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-brand motion-safe:group-hover:scale-[1.02]"
        />
      ) : (
        <PhotoFallback className="-z-10" />
      )}
      <div className="tile-scrim flex flex-col items-start p-6 md:p-8">
        <Chip>{newsCategoryLabel(post.category)}</Chip>
        <Heading className="mt-3 max-w-[30ch] text-display-md text-balance">{post.title}</Heading>
        <PublishedDate publishedAt={post.publishedAt} className="mt-2 text-small text-paper/80" />
      </div>
    </Link>
  )
}
