import type { ReactNode } from 'react'

import { NewsScene } from '@/components/home/news-scene'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { SectionHeading } from '@/components/ui/section-heading'
import { type NewsTeaser, getHeroArticle, getLatestNews } from '@/lib/news'

const TITLE_ID = 'aktuality-nadpis'
/** Posts in the scene's list. */
const LIMIT = 5

/** The featured post (else the newest) first, then the newest others. Null when loading fails. */
async function loadPosts(): Promise<NewsTeaser[] | null> {
  try {
    const lead = await getHeroArticle()
    if (!lead) return []
    return [lead, ...(await getLatestNews(LIMIT - 1, lead.id))]
  } catch (error) {
    console.error(error)
    return null
  }
}

/** The dark stage around the empty, error and loading states. */
function Stage({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-brand-950 py-16 text-white md:py-24">
      <Container>
        <SectionHeading id={TITLE_ID} eyebrow="Klubový deník" title="Aktuality" onDark />
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  )
}

/** Loading shape of the news scene. */
export function HomeNewsSkeleton() {
  return (
    <Stage>
      <Skeleton shape="card" count={1} cardClassName="h-96" />
    </Stage>
  )
}

/** „Aktuality" on the home page: the news scene, or its empty or error state. */
export async function HomeNews() {
  const posts = await loadPosts()

  if (!posts) {
    return (
      <Stage>
        <ErrorState onDark />
      </Stage>
    )
  }
  if (posts.length === 0) {
    return (
      <Stage>
        <EmptyState onDark title="Zatím tu nejsou žádné aktuality">
          Jakmile zveřejníme první článek, objeví se tady.
        </EmptyState>
      </Stage>
    )
  }
  return <NewsScene posts={posts} />
}
