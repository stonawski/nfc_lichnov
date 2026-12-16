import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'
import { ArticleView } from '@/components/news/article-view'
import { CopyLinkButton } from '@/components/news/copy-link-button'
import { NewsRows } from '@/components/news/news-row'
import { SectionHeader } from '@/components/section-header'
import { club } from '@/config/club'
import { newsCategoryLabel } from '@/config/news'
import { getMatchDetail } from '@/lib/matches'
import { getNewsBySlug, getPublishedSlugs, getRelatedNews } from '@/lib/news'
import { articleHref, facebookShareUrl } from '@/lib/news-view'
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
      <ArticleView
        post={post}
        match={match}
        footer={
          <>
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
          </>
        }
      />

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
