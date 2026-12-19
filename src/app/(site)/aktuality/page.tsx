import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LeadNewsCard, NewsCard, newsGridClass } from '@/components/news/news-card'
import { Pagination } from '@/components/news/pagination'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState } from '@/components/ui/data-state'
import { FilterLinks } from '@/components/ui/filter'
import { PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { type NewsList, getNewsList } from '@/lib/news'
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

/** Null when loading failed: the page shows the error state under its hero. */
async function loadList(page: number, category: string | undefined): Promise<NewsList | null> {
  try {
    return await getNewsList({ page, category })
  } catch (error) {
    console.error(error)
    return null
  }
}

/** Category filter in the panel under the hero (DESIGN.md v2, 7, Karta aktuality). */
function CategoryPanel({ list, category }: { list: NewsList; category: string | undefined }) {
  return (
    <div className="rounded-lg border border-sand-200 bg-card p-4 shadow-sm sm:p-5">
      <p className="mb-3 type-eyebrow text-brand-600">Druh zprávy</p>
      <FilterLinks
        label="Druh zprávy"
        options={[
          { href: '/aktuality', label: 'Všechny', selected: category === undefined },
          ...list.categories.map((option) => ({
            href: listHref(option.slug, 1),
            label: option.label,
            selected: option.slug === list.activeCategory?.slug,
          })),
        ]}
      />
    </div>
  )
}

/** Nothing published, or nothing in the chosen category. */
function NoPosts({ filtered }: { filtered: boolean }) {
  if (!filtered) {
    return (
      <EmptyState title="Zatím tu nejsou žádné aktuality">
        Jakmile zveřejníme první článek, objeví se tady.
      </EmptyState>
    )
  }
  return (
    <div className="flex flex-col items-center gap-6">
      <EmptyState title="V této kategorii zatím nic není" className="w-full">
        Zkuste jiný druh zprávy, nebo se podívejte na všechny aktuality.
      </EmptyState>
      <ButtonLink href="/aktuality" variant="light">
        Zobrazit všechny aktuality
      </ButtonLink>
    </div>
  )
}

export default async function NewsPage({ searchParams }: PageProps<'/aktuality'>) {
  const params = await searchParams
  const page = parsePage(params.strana)
  const category = firstParam(params.kategorie)?.trim() || undefined

  const list = await loadList(page, category)
  // Pages past the last one do not exist; page 1 always does (empty state).
  if (list && page > 1 && page > list.pageCount) notFound()

  // The newest post opens the first page as a large dark card; the rest are cards in a grid.
  const posts = list?.posts ?? []
  const lead = page === 1 ? posts[0] : undefined
  const cards = lead ? posts.slice(1) : posts
  const pagination = list && (
    <Pagination
      page={page}
      pageCount={list.pageCount}
      hrefFor={(target) => listHref(list.activeCategory?.slug, target)}
    />
  )

  return (
    <>
      <PageHeader
        eyebrow="Klubový deník"
        title="Co se děje"
        accent="v klubu."
        lead="Reportáže ze zápasů, pozvánky na akce a novinky ze života klubu."
      />

      <Container className="flex flex-col gap-8 pb-16 md:pb-24">
        {list && list.categories.length > 0 && <CategoryPanel list={list} category={category} />}
        {!list ? (
          <ErrorState />
        ) : posts.length === 0 ? (
          <NoPosts filtered={category !== undefined} />
        ) : (
          lead && <LeadNewsCard post={lead} />
        )}
      </Container>

      {cards.length > 0 && (
        <section aria-labelledby="prehled" className="bg-sand-100 py-16 md:py-24">
          <Container>
            <SectionHeading
              id="prehled"
              eyebrow={
                list && list.pageCount > 1 ? `Strana ${page} z ${list.pageCount}` : 'Přehled'
              }
              title={lead ? 'Další aktuality' : 'Starší aktuality'}
            />
            <ul className={`mt-8 ${newsGridClass}`}>
              {cards.map((post) => (
                <li key={post.id}>
                  <NewsCard post={post} headingLevel={3} />
                </li>
              ))}
            </ul>
            {list && list.pageCount > 1 && <div className="mt-12">{pagination}</div>}
          </Container>
        </section>
      )}
    </>
  )
}
