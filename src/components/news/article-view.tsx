import Image from 'next/image'
import type { ReactNode } from 'react'

import { Chip } from '@/components/chip'
import { Container } from '@/components/container'
import { MatchRow } from '@/components/matches/match-row'
import { ArticleBody } from '@/components/news/article-body'
import { ArticleImages, ArticleVideos } from '@/components/news/article-media'
import { PublishedDate } from '@/components/news/published-date'
import { PhotoFallback } from '@/components/photo-fallback'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import type { MatchView } from '@/lib/match-view'
import type { NewsArticle } from '@/lib/news'
import { bindShortWords } from '@/lib/typography'

/** Reading column: 68 characters of body text. */
const COLUMN = 'max-w-[68ch]'

type ArticleViewProps = {
  post: NewsArticle
  match: MatchView | null
  /** Under the body, above a top rule: team link, share buttons. */
  footer?: ReactNode
  /** False inside the admin, which has its own page width. */
  contained?: boolean
}

/**
 * A post as the public article page shows it: header, cover, body, photos, videos and the
 * linked match. The admin's draft preview renders the same component.
 */
export function ArticleView({ post, match, footer, contained = true }: ArticleViewProps) {
  const head = (
    <>
      <div className={COLUMN}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Chip>{newsCategoryLabel(post.category)}</Chip>
          <PublishedDate publishedAt={post.publishedAt} className="text-small text-ink/70" />
        </div>
        <h1 className="mt-4 text-display-lg text-balance text-forest">
          {bindShortWords(post.title)}
        </h1>
        {post.excerpt && <p className="mt-4 text-body-lg">{post.excerpt}</p>}
      </div>
      <div className="relative mt-8 aspect-video overflow-hidden bg-forest md:mt-10">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt=""
            fill
            preload
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover"
          />
        ) : (
          <PhotoFallback />
        )}
      </div>
    </>
  )

  const body = (
    <div className={cx(COLUMN, 'flex flex-col gap-12 md:gap-14')}>
      <ArticleBody content={post.content} />
      <ArticleImages images={post.images} />
      <ArticleVideos videos={post.videos} title={post.title} />

      {match && (
        <section aria-labelledby="zapas">
          <h2 id="zapas" className="mb-3 text-eyebrow text-ink/70">
            Zápas
          </h2>
          <ul className="border-t border-line">
            <MatchRow match={match} />
          </ul>
        </section>
      )}

      {footer && (
        <div className="flex flex-col items-start gap-6 border-t border-line pt-6">{footer}</div>
      )}
    </div>
  )

  if (!contained) {
    return (
      <article>
        <header>{head}</header>
        <div className="pt-10 md:pt-14">{body}</div>
      </article>
    )
  }

  return (
    <article>
      <Container as="header" className="pt-10 md:pt-16">
        {head}
      </Container>
      <Container className="pt-10 pb-16 md:pt-14 md:pb-24">{body}</Container>
    </article>
  )
}
