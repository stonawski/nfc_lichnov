import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Notice } from '@/components/admin/form'
import { ArticleView } from '@/components/news/article-view'
import { isUuid } from '@/lib/admin/article-form'
import { requireEditor } from '@/lib/admin/guard'
import { getArticlePreview } from '@/lib/admin/news'
import { articleEditPath, articlePreviewPath } from '@/lib/admin/paths'
import { getMatchDetail } from '@/lib/matches'
import { articleHref } from '@/lib/news-view'

export const metadata: Metadata = { title: 'Náhled článku' }

/**
 * Editors-only preview of a saved post, drafts included: the same article view as the public
 * page, read with the editor's session (RLS hides drafts from everyone else).
 */
export default async function ArticlePreviewPage({
  params,
}: PageProps<'/admin/clanky/[id]/nahled'>) {
  const { id } = await params
  const { supabase } = await requireEditor(articlePreviewPath(id))
  if (!isUuid(id)) notFound()

  const post = await getArticlePreview(supabase, id)
  if (!post) notFound()
  const match = post.matchId ? await getMatchDetail(post.matchId).catch(() => null) : null

  return (
    <>
      <Notice tone="info">
        {post.published ? (
          <>
            Náhled uložené verze. Článek je zveřejněný na{' '}
            <a href={articleHref(post)} className="font-bold underline underline-offset-4">
              {articleHref(post)}
            </a>
            .
          </>
        ) : (
          'Náhled konceptu. Článek není zveřejněný, vidí ho jen správci.'
        )}{' '}
        <Link href={articleEditPath(id)} className="font-bold underline underline-offset-4">
          Upravit
        </Link>
      </Notice>
      <div className="mt-8">
        <ArticleView post={post} match={match} contained={false} />
      </div>
    </>
  )
}
