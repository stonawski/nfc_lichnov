import { ButtonLink } from '@/components/button'

type PaginationProps = {
  page: number
  pageCount: number
  /** Link to a page of the same list (keeps the filter). */
  hrefFor: (page: number) => string
}

/** „Novější" / „Starší" between pages of a newest-first list. Nothing for a single page. */
export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) return null

  return (
    <nav
      aria-label="Stránkování"
      className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-4 md:mt-12"
    >
      <div>
        {page > 1 && (
          <ButtonLink href={hrefFor(page - 1)} variant="outline">
            Novější
          </ButtonLink>
        )}
      </div>
      <p className="text-small text-ink/70 tabular-nums">
        Strana {page} z {pageCount}
      </p>
      <div className="flex justify-end">
        {page < pageCount && (
          <ButtonLink href={hrefFor(page + 1)} variant="outline">
            Starší
          </ButtonLink>
        )}
      </div>
    </nav>
  )
}
