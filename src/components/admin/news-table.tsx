'use client'

import Link from 'next/link'
import { useDeferredValue, useState } from 'react'

import { linkClass } from '@/components/admin/form'
import { Chip } from '@/components/ui/chip'
import { EmptyState } from '@/components/ui/data-state'
import { SearchField } from '@/components/ui/field'
import { newsCategoryLabel } from '@/config/news'
import { type AdminArticleSummary, filterByTitle } from '@/lib/admin/news-list'
import { articleEditPath, articlePreviewPath } from '@/lib/admin/paths'
import { formatDate } from '@/lib/kickoff'
import { articleHref } from '@/lib/news-view'
import { type PluralForms, plural } from '@/lib/plural'

const ARTICLES: PluralForms = ['článek', 'články', 'článků']

export function StatusChip({ published }: { published: boolean }) {
  return published ? <Chip>Publikováno</Chip> : <Chip variant="status">Koncept</Chip>
}

/**
 * The admin list frame: white, sand-200 line, radius xl (lg below 640 px), rows split by
 * sand-200 lines. Shared by the article and gallery lists.
 */
export const adminTableFrameClass =
  'mt-6 rounded-lg border border-sand-200 bg-white px-4 sm:rounded-xl md:px-6'
export const adminTableClass = 'w-full border-collapse text-left type-small'
export const adminTheadRowClass = 'border-b border-sand-200 type-eyebrow text-ink-500'
export const adminRowClass =
  'grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-b border-sand-200 py-4 last:border-b-0 md:table-row md:py-0'
export const adminTitleLinkClass =
  'type-body font-bold text-brand-900 hover:text-brand-600 hover:underline'

/** All posts, newest first, with a title search (diacritics optional). */
export function NewsTable({ articles }: { articles: AdminArticleSummary[] }) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const rows = filterByTitle(articles, deferredQuery)

  return (
    <>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <SearchField
          id="hledat"
          label="Hledat podle názvu"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
          className="w-full max-w-[360px]"
        />
        <p role="status" className="type-small text-ink-500">
          {query
            ? `${plural(rows.length, ARTICLES)} z ${articles.length}`
            : plural(articles.length, ARTICLES)}
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={articles.length === 0 ? 'Zatím tu nejsou žádné články.' : 'Nic nenalezeno.'}
          className="mt-6"
        >
          {articles.length === 0
            ? 'První článek přidáte tlačítkem „Nový článek“.'
            : 'Názvu neodpovídá žádný článek. Zkuste kratší nebo jiné slovo.'}
        </EmptyState>
      ) : (
        <div className={adminTableFrameClass}>
          <table className={adminTableClass}>
            <thead className="max-md:sr-only">
              <tr className={adminTheadRowClass}>
                <th scope="col" className="py-4 pr-4">
                  Název
                </th>
                <th scope="col" className="py-4 pr-4">
                  Kategorie
                </th>
                <th scope="col" className="py-4 pr-4">
                  Stav
                </th>
                <th scope="col" className="py-4 pr-4">
                  Publikováno
                </th>
                <th scope="col" className="py-4">
                  <span className="sr-only">Akce</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((article) => (
                <tr key={article.id} className={adminRowClass}>
                  <td className="col-span-2 md:py-3 md:pr-4">
                    <Link href={articleEditPath(article.id)} className={adminTitleLinkClass}>
                      {article.title}
                    </Link>
                    {article.featured && (
                      <span className="ml-2 type-eyebrow whitespace-nowrap text-brand-600">
                        Zvýrazněný
                      </span>
                    )}
                    <span className="mt-1 block text-ink-500 md:hidden">
                      {newsCategoryLabel(article.category)}
                      {article.publishedAt && ` · ${formatDate(new Date(article.publishedAt))}`}
                    </span>
                  </td>
                  <td className="hidden py-3 pr-4 md:table-cell">
                    {newsCategoryLabel(article.category)}
                  </td>
                  <td className="self-center md:py-3 md:pr-4">
                    <StatusChip published={article.published} />
                  </td>
                  <td className="hidden py-3 pr-4 whitespace-nowrap tabular-nums md:table-cell">
                    {article.publishedAt ? formatDate(new Date(article.publishedAt)) : '–'}
                  </td>
                  <td className="self-center md:py-3">
                    <span className="flex justify-end gap-4 whitespace-nowrap">
                      <Link href={articleEditPath(article.id)} className={linkClass}>
                        Upravit
                      </Link>
                      <a
                        href={
                          article.published ? articleHref(article) : articlePreviewPath(article.id)
                        }
                        target="_blank"
                        rel="noopener"
                        className={linkClass}
                      >
                        Zobrazit
                        <span className="sr-only">
                          {article.published ? ' na webu' : ' náhled konceptu'} (otevře se v novém
                          okně)
                        </span>
                      </a>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
