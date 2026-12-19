import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { filterClass } from '@/components/ui/filter'
import { pageWindow } from '@/lib/news-view'

type PaginationProps = {
  page: number
  pageCount: number
  /** Link to a page of the same list (keeps the filter). */
  hrefFor: (page: number) => string
}

/**
 * Pages of a newest-first list in the filter look (DESIGN.md v2, 7, Řádkový výpis: Stránkování):
 * „Novější", the page numbers with the current one as `aria-current="page"`, „Starší". The
 * numbers take their own row below 640 px. Nothing for a single page.
 */
export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) return null

  return (
    <nav
      aria-label="Stránkování"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
    >
      <div className="min-w-28">
        {page > 1 && (
          <Link href={hrefFor(page - 1)} rel="prev" className={filterClass({ selected: false })}>
            <ArrowLeft size={16} aria-hidden="true" />
            Novější
          </Link>
        )}
      </div>

      <ul className="order-last flex w-full flex-wrap justify-center gap-2 sm:order-none sm:w-auto">
        {pageWindow(page, pageCount).map((item, index) =>
          item === 'gap' ? (
            <li
              key={`gap-${index}`}
              aria-hidden="true"
              className="flex min-h-11 items-center px-1 type-small text-ink-500"
            >
              …
            </li>
          ) : (
            <li key={item} className="flex">
              <Link
                href={hrefFor(item)}
                aria-current={item === page ? 'page' : undefined}
                className={filterClass({
                  selected: item === page,
                  className: 'min-w-11 tabular-nums',
                })}
              >
                <span className="sr-only">Strana </span>
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>

      <div className="flex min-w-28 justify-end">
        {page < pageCount && (
          <Link href={hrefFor(page + 1)} rel="next" className={filterClass({ selected: false })}>
            Starší
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </nav>
  )
}
