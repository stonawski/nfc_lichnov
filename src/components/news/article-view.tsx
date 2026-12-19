import type { ReactNode } from 'react'

import { MatchCard } from '@/components/matches/match-card'
import { ArticleBody } from '@/components/news/article-body'
import { ArticleImages, ArticleVideos } from '@/components/news/article-media'
import { NewsPhoto } from '@/components/news/news-photo'
import { PublishedDate } from '@/components/news/published-date'
import { Container } from '@/components/ui/container'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import type { MatchView } from '@/lib/match-view'
import type { NewsArticle } from '@/lib/news'
import { bindShortWords } from '@/lib/typography'

/** Reading column (DESIGN.md v2, 6.1): 70ch of the 18 px article text, centred. */
const COLUMN = 'mx-auto w-full max-w-[70ch] type-article'

type ArticleViewProps = {
  post: NewsArticle
  match: MatchView | null
  /** Under the body, above a sand-200 line: back, copy and share buttons, the team link. */
  footer?: ReactNode
  /** False inside the admin, which has its own page width: the hero becomes a card. */
  contained?: boolean
}

/** Meta row, title and lead of the hero, on the brand-950 veil anchored to the text. */
function HeroText({ post }: { post: NewsArticle }) {
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2 type-eyebrow">
        <span className="text-mint">{newsCategoryLabel(post.category)}</span>
        {post.publishedAt && <span aria-hidden="true" className="size-1 rounded-full bg-mint" />}
        <PublishedDate publishedAt={post.publishedAt} className="text-on-dark-muted tabular-nums" />
      </p>
      <h1 className="mt-5 max-w-[1020px] type-h1 text-balance break-words hyphens-auto text-white">
        {bindShortWords(post.title)}
      </h1>
      {post.excerpt && (
        <p className="mt-6 max-w-[60ch] type-lead text-white">{bindShortWords(post.excerpt)}</p>
      )}
    </>
  )
}

/**
 * Article hero (DESIGN.md v2, 5.2 and 7, Detail článku): the cover across the full width (the
 * field photo without one), brand-950 veils from the left and under the text, the content at the
 * bottom. At least 528 / 608 / 688 px high; it moves up under the floating header.
 */
function ArticleHero({ post, contained }: { post: NewsArticle; contained: boolean }) {
  return (
    <header
      className={cx(
        'relative isolate flex flex-col justify-end overflow-hidden bg-brand-950 text-white',
        contained
          ? '-mt-21 min-h-132 pt-33 sm:-mt-22 sm:min-h-152 sm:pt-34 lg:min-h-172'
          : 'min-h-96 rounded-xl pt-24',
      )}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <NewsPhoto src={post.coverImage} sizes="100vw" preload fallbackClassName="opacity-70" />
        <div className="absolute inset-0 veil-article-x" />
      </div>
      <div className="photo-scrim [--scrim-fade:160px] photo-scrim-deep">
        {contained ? (
          <Container className="pb-12 sm:pb-16 lg:pb-20">
            <HeroText post={post} />
          </Container>
        ) : (
          <div className="p-6 md:p-8">
            <HeroText post={post} />
          </div>
        )}
      </div>
    </header>
  )
}

/**
 * A post as the public article page shows it: the dark hero, then the body in a white 70ch
 * column under a brand-500 stripe, photos, videos, the linked match and the footer. The admin's
 * draft preview renders the same component.
 */
export function ArticleView({ post, match, footer, contained = true }: ArticleViewProps) {
  const body = (
    <div className={cx(COLUMN, 'flex flex-col gap-12 md:gap-16')}>
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-3 border-b border-sand-200 pb-5">
          <span aria-hidden="true" className="h-1 w-12 shrink-0 rounded-full bg-brand-500" />
          <span className="type-eyebrow text-ink-500">NFC Lichnov · Klubový deník</span>
        </div>
        <ArticleBody content={post.content} />
      </div>
      <ArticleImages images={post.images} />
      <ArticleVideos videos={post.videos} title={post.title} />

      {match && (
        <section aria-labelledby="zapas">
          <h2 id="zapas" className="mb-6 type-h3 text-brand-900">
            Zápas
          </h2>
          <div className="max-w-[480px]">
            <MatchCard match={match} />
          </div>
        </section>
      )}

      {footer && (
        <div className="flex flex-col items-start gap-6 border-t border-sand-200 pt-8">
          {footer}
        </div>
      )}
    </div>
  )

  return (
    <article>
      <ArticleHero post={post} contained={contained} />
      {contained ? (
        <div className="bg-white">
          <Container className="pt-14 pb-16 md:pt-20 md:pb-24">{body}</Container>
        </div>
      ) : (
        <div className="pt-10 md:pt-14">{body}</div>
      )}
    </article>
  )
}
