import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Container } from '@/components/container'
import { FilterLinks } from '@/components/filter-links'
import { NewsRows } from '@/components/news/news-row'
import { NewsTile } from '@/components/news/news-tile'
import { Pagination } from '@/components/news/pagination'
import { PageHeader } from '@/components/page-header'
import { getNewsList } from '@/lib/news'
import { firstParam, parsePage } from '@/lib/news-view'

// Data is cached for 300 s in src/lib/news.ts; the filter and page come from the query string.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Aktuality',
  description: 'Novinky, reportáže ze zápasů a pozvánky na akce NFC Lichnov.',
  // Filtered and paginated variants are the same list: one canonical URL.
  alternates: { canonical: '/aktuality' },
}

/** `/aktuality?kategorie=…&strana=…`, without defaults. */
function listHref(category: string | undefined, page: number): string {
  const params = new URLSearchParams()
  if (category) params.set('kategorie', category)
  if (page > 1) params.set('strana', String(page))
  const query = params.toString()
  return query ? `/aktuality?${query}` : '/aktuality'
}

export default async function NewsPage({ searchParams }: PageProps<'/aktuality'>) {
  const params = await searchParams
  const page = parsePage(params.strana)
  const category = firstParam(params.kategorie)?.trim() || undefined

  const { posts, pageCount, categories, activeCategory } = await getNewsList({ page, category })
  // Pages past the last one do not exist; page 1 always does (empty state).
  if (page > 1 && page > pageCount) notFound()

  // The newest post opens the first page as a large tile; every other post is a row.
  const lead = page === 1 ? posts[0] : undefined
  const rows = lead ? posts.slice(1) : posts

  return (
    <>
      <PageHeader title="Aktuality" />
      <Container className="pb-16 md:pb-24">
        {categories.length > 0 && (
          <FilterLinks
            label="Kategorie"
            options={[
              { href: '/aktuality', label: 'Vše', selected: category === undefined },
              ...categories.map((option) => ({
                href: listHref(option.slug, 1),
                label: option.label,
                selected: option.slug === activeCategory?.slug,
              })),
            ]}
          />
        )}

        {posts.length === 0 ? (
          <p className="mt-8 text-body-lg md:mt-10">Zatím tu nic není.</p>
        ) : (
          <>
            {lead && (
              <div className="mt-8 md:mt-10">
                <NewsTile post={lead} layout="lead" headingLevel={2} preload />
              </div>
            )}
            {rows.length > 0 && <NewsRows posts={rows} className="mt-8 md:mt-10" />}
          </>
        )}

        <Pagination
          page={page}
          pageCount={pageCount}
          hrefFor={(target) => listHref(activeCategory?.slug, target)}
        />
      </Container>
    </>
  )
}
