import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ArticleEditor } from '@/components/admin/article-editor'
import { BackLink } from '@/components/admin/back-link'
import { isUuid } from '@/lib/admin/article-form'
import { requireEditor } from '@/lib/admin/guard'
import { getArticleForEdit, getEditorOptions } from '@/lib/admin/news'
import { NEWS_LIST_PATH, articleEditPath } from '@/lib/admin/paths'
import { firstParam } from '@/lib/news-view'

export const metadata: Metadata = { title: 'Úprava článku' }

export default async function EditArticlePage({
  params,
  searchParams,
}: PageProps<'/admin/clanky/[id]'>) {
  const { id } = await params
  const { supabase } = await requireEditor(articleEditPath(id))
  if (!isUuid(id)) notFound()

  const article = await getArticleForEdit(supabase, id)
  if (!article) notFound()
  const { input, storedCategory } = article
  const [options, query] = await Promise.all([
    getEditorOptions(supabase, { teamId: input.teamId, matchId: input.matchId }),
    searchParams,
  ])

  return (
    <>
      <BackLink href={NEWS_LIST_PATH}>Články</BackLink>
      <div className="mt-2">
        <ArticleEditor
          // A different post (or a fresh load) starts a fresh form.
          key={input.id}
          initial={input}
          isNew={false}
          storedCategory={storedCategory}
          options={options}
          justSaved={firstParam(query.ulozeno) === '1'}
        />
      </div>
    </>
  )
}
