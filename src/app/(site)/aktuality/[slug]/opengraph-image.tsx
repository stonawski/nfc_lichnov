import { club } from '@/config/club'
import { newsCategoryLabel } from '@/config/news'
import { formatLongDate } from '@/lib/kickoff'
import { getNewsBySlug } from '@/lib/news'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og'

/** Share image of a post: the v2 card with the cover photo, or the field photo without one. */
export const alt = `Aktualita ${club.shortName}`
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE
export const revalidate = 300

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getNewsBySlug((await params).slug)
  if (!post) return new Response('Not found', { status: 404 })

  return renderOgCard({
    eyebrow: newsCategoryLabel(post.category),
    title: post.title,
    meta: post.publishedAt ? formatLongDate(new Date(post.publishedAt)) : undefined,
    photo: post.coverImage,
  })
}
