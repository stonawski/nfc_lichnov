import Image from 'next/image'
import Link from 'next/link'

import { Chip } from '@/components/chip'
import { PublishedDate } from '@/components/news/published-date'
import { PhotoFallback } from '@/components/photo-fallback'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import type { NewsTeaser } from '@/lib/news'
import { articleHref } from '@/lib/news-view'

type NewsRowProps = {
  post: NewsTeaser
  /** Level of the title in the page outline. */
  headingLevel?: 2 | 3
}

/**
 * A post in a list: category chip and date, title in display-md, the excerpt clamped to two
 * lines and a 3:2 cover, on the left on mobile and on the right from 768px. The whole row is the
 * link. Goes in a `<ul>` that draws the 1px lines between rows.
 */
export function NewsRow({ post, headingLevel = 2 }: NewsRowProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <li>
      <Link
        href={articleHref(post)}
        className="group grid grid-cols-[112px_minmax(0,1fr)] items-start gap-4 py-6 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-6 md:grid-cols-[minmax(0,1fr)_280px] md:gap-10 md:py-8 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="relative aspect-[3/2] overflow-hidden bg-forest md:order-last">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt=""
              fill
              sizes="(min-width: 1024px) 320px, (min-width: 768px) 280px, (min-width: 640px) 176px, 112px"
              className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-brand motion-safe:group-hover:scale-[1.02]"
            />
          ) : (
            <PhotoFallback />
          )}
        </div>
        <div className="flex min-w-0 flex-col items-start">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Chip>{newsCategoryLabel(post.category)}</Chip>
            <PublishedDate publishedAt={post.publishedAt} className="text-small text-ink/70" />
          </div>
          <Heading className="mt-3 text-display-md text-balance text-forest decoration-club-green decoration-2 underline-offset-4 group-hover:underline">
            {post.title}
          </Heading>
          {post.excerpt && <p className="mt-2 line-clamp-2 max-w-[68ch]">{post.excerpt}</p>}
        </div>
      </Link>
    </li>
  )
}

/** Rows of posts between 1px lines. */
export function NewsRows({
  posts,
  headingLevel,
  className,
}: {
  posts: NewsTeaser[]
  headingLevel?: 2 | 3
  className?: string
}) {
  return (
    <ul className={cx('divide-y divide-line border-y border-line', className)}>
      {posts.map((post) => (
        <NewsRow key={post.id} post={post} headingLevel={headingLevel} />
      ))}
    </ul>
  )
}
