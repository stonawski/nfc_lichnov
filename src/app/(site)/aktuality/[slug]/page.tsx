import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/json-ld'
import { ArticleView } from '@/components/news/article-view'
import { CopyLinkButton } from '@/components/news/copy-link-button'
import { NewsCard } from '@/components/news/news-card'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { scrollFrameClass } from '@/components/ui/filter'
import { SectionHeading } from '@/components/ui/section-heading'
import { club } from '@/config/club'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/json-ld'
import { getMatchDetail } from '@/lib/matches'
import { getNewsBySlug, getPublishedSlugs, getRelatedNews, type NewsArticle } from '@/lib/news'
import { articleHref, facebookShareUrl } from '@/lib/news-view'
import { metaDescription } from '@/lib/seo'
import { absoluteUrl, SITE_URL } from '@/lib/site-url'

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

  const description = articleDescription(post)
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
      // No `images`: opengraph-image.tsx in this folder draws the card with the cover.
    },
    twitter: { card: 'summary_large_image', title: post.title, description },
  }
}

/** The excerpt, else the start of the text, else a sentence with the title. */
function articleDescription(post: NewsArticle): string {
  return (
    metaDescription(post.excerpt) ||
    metaDescription(post.content) ||
    `${post.title}. Aktuality z webu ${club.shortName}.`
  )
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
      <JsonLd
        data={[
          articleJsonLd(
            {
              title: post.title,
              description: articleDescription(post),
              path: articleHref(post),
              image: post.coverImage,
              publishedAt: post.publishedAt,
              updatedAt: post.updatedAt,
            },
            SITE_URL,
          ),
          breadcrumbJsonLd(
            [
              { name: 'Aktuality', path: '/aktuality' },
              { name: post.title, path: articleHref(post) },
            ],
            SITE_URL,
          ),
        ]}
      />
      <ArticleView
        post={post}
        match={match}
        footer={
          <>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/aktuality" iconStart={ArrowLeft}>
                Zpět na aktuality
              </ButtonLink>
              <CopyLinkButton url={shareUrl} />
              <ButtonLink href={facebookShareUrl(shareUrl)} external variant="light">
                Sdílet na Facebooku
              </ButtonLink>
            </div>
            {post.team && (
              <ButtonLink
                href={`/tymy/${encodeURIComponent(post.team.slug)}`}
                variant="link"
                iconEnd={ArrowRight}
              >
                Více o týmu {post.team.name}
              </ButtonLink>
            )}
          </>
        }
      />

      {related.length > 0 && (
        <section aria-labelledby="dalsi-aktuality" className="bg-sand-100 py-16 md:py-24">
          <Container>
            <SectionHeading
              id="dalsi-aktuality"
              eyebrow="Čti dál"
              title="Další aktuality"
              link={{ href: '/aktuality', label: 'Všechny aktuality' }}
            />
            {/* A scrolling row on phones and tablets (DESIGN.md v2, 6.1); three cards fit from
                1024 px. The row runs to the screen edges so the cards scroll out of view. */}
            <div className={cx(scrollFrameClass, 'mt-8')}>
              <ul className="-mx-5 scrollbar-none flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto scroll-fade-x px-5 pt-1 pb-4 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:gap-6 lg:overflow-visible lg:[mask-image:none] lg:p-0">
                {related.map((item) => (
                  <li key={item.id} className="w-[min(82vw,328px)] shrink-0 snap-start">
                    <NewsCard post={item} variant="rail" headingLevel={3} />
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
