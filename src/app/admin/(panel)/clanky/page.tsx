import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'

import { Notice } from '@/components/admin/form'
import { NewsTable } from '@/components/admin/news-table'
import { ButtonLink } from '@/components/ui/button'
import { requireEditor } from '@/lib/admin/guard'
import { listArticles } from '@/lib/admin/news'
import { NEW_ARTICLE_PATH, NEWS_LIST_PATH } from '@/lib/admin/paths'
import { firstParam } from '@/lib/news-view'

export const metadata: Metadata = { title: 'Články' }

export default async function ArticlesPage({ searchParams }: PageProps<'/admin/clanky'>) {
  const { supabase } = await requireEditor(NEWS_LIST_PATH)
  const [articles, params] = await Promise.all([listArticles(supabase), searchParams])

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="type-h2 text-brand-900">Články</h1>
        <ButtonLink href={NEW_ARTICLE_PATH} iconEnd={ArrowRight}>
          Nový článek
        </ButtonLink>
      </div>
      {firstParam(params.smazano) && (
        <Notice tone="success" className="mt-6">
          Článek je smazaný.
        </Notice>
      )}
      <NewsTable articles={articles} />
    </>
  )
}
