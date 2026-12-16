import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { ButtonLink } from '@/components/button'
import { Chip } from '@/components/chip'
import { Container } from '@/components/container'
import { MatchRow } from '@/components/matches/match-row'
import { ArticleBody } from '@/components/news/article-body'
import { ArticleImages, ArticleVideos } from '@/components/news/article-media'
import { CopyLinkButton } from '@/components/news/copy-link-button'
import { NewsRows } from '@/components/news/news-row'
import { PublishedDate } from '@/components/news/published-date'
import { PhotoFallback } from '@/components/photo-fallback'
import { SectionHeader } from '@/components/section-header'
import { club } from '@/config/club'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import { getMatchDetail } from '@/lib/matches'
import { getNewsBySlug, getPublishedSlugs, getRelatedNews } from '@/lib/news'
import { articleHref, facebookShareUrl } from '@/lib/news-view'
import { bindShortWords } from '@/lib/typography'
import { absoluteUrl } from '@/lib/site-url'

export const revalidate = 300

/** „Další aktuality" under the post. */
const RELATED_LIMIT = 3

/** Published posts are prerendered; others render on first visit (and 404 unless published). */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    return (await getPublishedSlugs()).map((slug) => ({ slug }))
  } catch (error) {
    console.error(error)
    return []
  }
}

export async function generateMetadata({
  params,
}: PageProps<'/aktuality/[slug]'>): Promise<Metadata> {
  const post = await getNewsBySlug((await params).slug)
  if (!post) notFound()

  const description = post.excerpt || `${post.title}. Aktuality z webu ${club.shortName}.`
  const url = articleHref(post)

  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      siteName: club.shortName,
      locale: 'cs_CZ',
      title: post.title,
      description,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      section: newsCategoryLabel(post.category),
      // Without a cover, `images` stays out so opengraph-image.tsx in this folder is used.
      ...(post.coverImage && { images: [{ url: post.coverImage, alt: post.title }] }),
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
      ...(post.coverImage && { images: [{ url: post.coverImage, alt: post.title }] }),
    },
  }
}

/** A failed query hides its block instead of failing the page. */
async function orElse<T>(load: Promise<T>, fallback: T): Promise<T> {
  try {
    return await load
  } catch (error) {
    console.error(error)
    return fallback
  }
}

/** Reading column: 68 characters of body text. */
const COLUMN = 'max-w-[68ch]'

export default async function ArticlePage({ params }: PageProps<'/aktuality/[slug]'>) {
  const post = await getNewsBySlug((await params).slug)
  if (!post) notFound()

  const [match, related] = await Promise.all([
    post.matchId ? orElse(getMatchDetail(post.matchId), null) : null,
    orElse(getRelatedNews(post.id, RELATED_LIMIT), []),
  ])
  const shareUrl = absoluteUrl(articleHref(post))

  return (
    <>
      <article>
        <Container as="header" className="pt-10 md:pt-16">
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
        </Container>

        <Container className="pt-10 pb-16 md:pt-14 md:pb-24">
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

            <div className="flex flex-col items-start gap-6 border-t border-line pt-6">
              {post.team && (
                <ButtonLink
                  href={`/tymy/${encodeURIComponent(post.team.slug)}`}
                  variant="link"
                  chevron
                >
                  Více o týmu {post.team.name}
                </ButtonLink>
              )}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                <ButtonLink href={facebookShareUrl(shareUrl)} external variant="link">
                  Sdílet na Facebooku
                </ButtonLink>
                <CopyLinkButton url={shareUrl} />
              </div>
            </div>
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="dalsi-aktuality" className="bg-paper-2 py-12 md:py-16">
          <Container>
            <SectionHeader
              id="dalsi-aktuality"
              title="Další aktuality"
              link={{ href: '/aktuality', label: 'Všechny aktuality' }}
            />
            <NewsRows posts={related} headingLevel={3} className="mt-6 md:mt-8" />
          </Container>
        </section>
      )}
    </>
  )
}
