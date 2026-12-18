import type { Metadata } from 'next'
import Link from 'next/link'

import { ArticleEditor } from '@/components/admin/article-editor'
import type { ArticleInput } from '@/lib/admin/article-form'
import { requireEditor } from '@/lib/admin/guard'
import { getEditorOptions } from '@/lib/admin/news'
import { NEW_ARTICLE_PATH, NEWS_LIST_PATH } from '@/lib/admin/paths'

export const metadata: Metadata = { title: 'Nový článek' }

export default async function NewArticlePage() {
  const { supabase } = await requireEditor(NEW_ARTICLE_PATH)
  const options = await getEditorOptions(supabase, { teamId: '', matchId: '' })

  // The id exists before the first save, so photos can be uploaded to news/<id>/ right away.
  const initial: ArticleInput = {
    id: crypto.randomUUID(),
    title: '',
    slug: '',
    category: '',
    teamId: '',
    matchId: '',
    excerpt: '',
    content: '',
    coverImage: null,
    featured: false,
    published: false,
    publishedAt: null,
    media: [],
  }

  return (
    <>
      <Link href={NEWS_LIST_PATH} className="text-small font-medium hover:underline">
        ‹ Články
      </Link>
      <div className="mt-4">
        <ArticleEditor initial={initial} isNew storedCategory={null} options={options} />
      </div>
    </>
  )
}
