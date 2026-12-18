'use client'

import Link from 'next/link'
import { useDeferredValue, useState } from 'react'

import { inputClass } from '@/components/admin/form'
import { Chip } from '@/components/chip'
import { newsCategoryLabel } from '@/config/news'
import { type AdminArticleSummary, filterByTitle } from '@/lib/admin/news-list'
import { articleEditPath, articlePreviewPath } from '@/lib/admin/paths'
import { formatDate } from '@/lib/kickoff'
import { articleHref } from '@/lib/news-view'
import { type PluralForms, plural } from '@/lib/plural'

const ARTICLES: PluralForms = ['článek', 'články', 'článků']

export function StatusChip({ published }: { published: boolean }) {
  return published ? <Chip>Publikováno</Chip> : <Chip variant="outline">Koncept</Chip>
}

const actionClass =
  'font-bold underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current'

/** All posts, newest first, with a title search (diacritics optional). */
export function NewsTable({ articles }: { articles: AdminArticleSummary[] }) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const rows = filterByTitle(articles, deferredQuery)

  return (
    <>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-[360px]">
          <label htmlFor="hledat" className="text-eyebrow text-ink/80">
            Hledat podle názvu
          </label>
          <input
            id="hledat"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            className={`${inputClass} mt-2`}
          />
        </div>
        <p role="status" className="text-small text-ink/70">
          {query
            ? `${plural(rows.length, ARTICLES)} z ${articles.length}`
            : plural(articles.length, ARTICLES)}
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-8 border-t border-line pt-6">
          {articles.length === 0
            ? 'Zatím tu nejsou žádné články.'
            : 'Názvu neodpovídá žádný článek.'}
        </p>
      ) : (
        <table className="mt-6 w-full border-collapse text-left text-small">
          <thead className="max-md:sr-only">
            <tr className="border-b-2 border-forest text-eyebrow text-ink/80">
              <th scope="col" className="py-3 pr-4">
                Název
              </th>
              <th scope="col" className="py-3 pr-4">
                Kategorie
              </th>
              <th scope="col" className="py-3 pr-4">
                Stav
              </th>
              <th scope="col" className="py-3 pr-4">
                Publikováno
              </th>
              <th scope="col" className="py-3">
                <span className="sr-only">Akce</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((article) => (
              <tr
                key={article.id}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-b border-line py-3 md:table-row md:py-0"
              >
                <td className="col-span-2 md:py-3 md:pr-4">
                  <Link
                    href={articleEditPath(article.id)}
                    className="text-[17px] font-bold text-forest hover:underline"
                  >
                    {article.title}
                  </Link>
                  {article.featured && (
                    <span className="ml-2 text-[12px] font-bold tracking-[0.06em] text-green-deep uppercase">
                      Zvýrazněný
                    </span>
                  )}
                  <span className="mt-1 block text-ink/70 md:hidden">
                    {newsCategoryLabel(article.category)}
                    {article.publishedAt && ` · ${formatDate(new Date(article.publishedAt))}`}
                  </span>
                </td>
                <td className="hidden py-3 pr-4 md:table-cell">
                  {newsCategoryLabel(article.category)}
                </td>
                <td className="md:py-3 md:pr-4">
                  <StatusChip published={article.published} />
                </td>
                <td className="hidden py-3 pr-4 whitespace-nowrap tabular-nums md:table-cell">
                  {article.publishedAt ? formatDate(new Date(article.publishedAt)) : '–'}
                </td>
                <td className="self-center md:py-3">
                  <span className="flex justify-end gap-4 whitespace-nowrap">
                    <Link href={articleEditPath(article.id)} className={actionClass}>
                      Upravit
                    </Link>
                    <a
                      href={
                        article.published ? articleHref(article) : articlePreviewPath(article.id)
                      }
                      target="_blank"
                      rel="noopener"
                      className={actionClass}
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
      )}
    </>
  )
}
