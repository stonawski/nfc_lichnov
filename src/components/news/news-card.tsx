import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import { NewsPhoto } from '@/components/news/news-photo'
import { PublishedDate } from '@/components/news/published-date'
import { Chip } from '@/components/ui/chip'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import type { NewsTeaser } from '@/lib/news'
import { articleHref } from '@/lib/news-view'
import { bindShortWords } from '@/lib/typography'

/** Card grid (DESIGN.md v2, 6.1): 1 / 2 (768 px) / 3 (1024 px) columns, gap 16 / 24 px. */
export const newsGridClass = 'grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6'

const liftClass =
  'hover:shadow-soft motion-safe:transition-[box-shadow,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5'

/**
 * grid: card of the /aktuality grid, white with a sand-200 line, radius xl (lg below 640 px).
 * rail: „Další aktuality" under a post, 328 px wide in a scrolling row, radius lg, no line,
 * shadow-sm.
 */
export type NewsCardVariant = 'grid' | 'rail'

type NewsCardProps = {
  post: NewsTeaser
  variant?: NewsCardVariant
  /** Level of the title in the page outline. */
  headingLevel?: 2 | 3
}

/**
 * Karta aktuality (DESIGN.md v2, 7): the whole card links to the post. Cover 16:10 (zoom 1.02 on
 * hover), category eyebrow brand-600 with ArrowUpRight, title h3 brand-900, excerpt in three
 * lines and the date under a sand-200 line.
 */
export function NewsCard({ post, variant = 'grid', headingLevel = 2 }: NewsCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const rail = variant === 'rail'

  return (
    <Link
      href={articleHref(post)}
      className={cx(
        'group flex h-full flex-col overflow-hidden rounded-lg bg-white',
        rail ? 'shadow-sm' : 'border border-sand-200 sm:rounded-xl',
        liftClass,
      )}
    >
      <span className="relative block aspect-[16/10] overflow-hidden bg-brand-900">
        <NewsPhoto
          src={post.coverImage}
          sizes={
            rail
              ? '328px'
              : '(min-width: 1280px) 384px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw'
          }
          zoom
        />
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="flex items-start justify-between gap-4">
          <span className="type-eyebrow text-brand-600">{newsCategoryLabel(post.category)}</span>
          <ArrowUpRight
            size={20}
            aria-hidden="true"
            className="shrink-0 text-ink-500 group-hover:text-brand-600 motion-safe:transition-[color,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
          />
        </span>
        <Heading
          className={cx(
            'mt-3 type-h3 text-balance break-words text-brand-900',
            rail && 'line-clamp-3',
          )}
        >
          {bindShortWords(post.title)}
        </Heading>
        {post.excerpt && !rail && (
          <p className="mt-3 line-clamp-3 type-body text-ink-500">{post.excerpt}</p>
        )}
        <span className="mt-auto block pt-5">
          <span className="block border-t border-sand-200 pt-4">
            <PublishedDate
              publishedAt={post.publishedAt}
              className="type-small text-ink-500 tabular-nums"
            />
          </span>
        </span>
      </span>
    </Link>
  )
}

type LeadNewsCardProps = {
  post: NewsTeaser
  /** Level of the title in the page outline. */
  headingLevel?: 2 | 3
}

/**
 * The newest post on top of /aktuality (DESIGN.md v2, 7, Připnutá aktualita): a dark card over
 * the cover, radius xl, at least 304 px high (480 px from 1024 px). Category in mint, date in
 * on-dark-muted and the title in the H2 look, all on the brand-900 veil anchored to the text
 * (5.3, at least 82 %).
 */
export function LeadNewsCard({ post, headingLevel = 2 }: LeadNewsCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <Link
      href={articleHref(post)}
      className="group relative isolate flex min-h-76 flex-col justify-end overflow-hidden rounded-lg bg-brand-900 text-white shadow-lg sm:rounded-xl lg:min-h-120"
    >
      <span aria-hidden="true" className="absolute inset-0 -z-10">
        <NewsPhoto
          src={post.coverImage}
          sizes="(min-width: 1280px) 1176px, 100vw"
          preload
          zoom
          fallbackClassName="opacity-70"
        />
      </span>
      <span className="absolute top-5 left-5 sm:top-6 sm:left-6">
        <Chip variant="glass">Nejnovější</Chip>
      </span>

      <span className="photo-scrim block p-6 [--scrim-fade:120px] sm:p-8 lg:p-10">
        <span className="flex items-end justify-between gap-6">
          <span className="flex max-w-[760px] min-w-0 flex-col items-start">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="type-eyebrow text-mint">{newsCategoryLabel(post.category)}</span>
              {post.publishedAt && (
                <span aria-hidden="true" className="size-1 rounded-full bg-mint" />
              )}
              <PublishedDate
                publishedAt={post.publishedAt}
                className="type-eyebrow text-on-dark-muted tabular-nums"
              />
            </span>
            <Heading className="mt-4 type-h2 text-balance break-words text-white">
              {bindShortWords(post.title)}
            </Heading>
            {post.excerpt && (
              <p className="mt-4 line-clamp-2 max-w-[60ch] type-body text-white">{post.excerpt}</p>
            )}
          </span>
          <span
            aria-hidden="true"
            className="hidden size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 sm:inline-flex"
          >
            <ArrowUpRight
              size={20}
              className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            />
          </span>
        </span>
      </span>
    </Link>
  )
}
