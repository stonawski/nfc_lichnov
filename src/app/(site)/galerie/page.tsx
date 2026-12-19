import type { Metadata } from 'next'

import { GalleryGrid } from '@/components/galleries/gallery-grid'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState } from '@/components/ui/data-state'
import { FilterLinks } from '@/components/ui/filter'
import { type HeroFact, HeroFacts, PageHeader } from '@/components/ui/page-header'
import {
  type GallerySummary,
  type GalleryTeam,
  getGalleries,
  getGalleryTeams,
} from '@/lib/galleries'
import { firstParam } from '@/lib/news-view'
import { pluralForm } from '@/lib/plural'

// Data is cached for 300 s in src/lib/galleries.ts; the team filter comes from the query string.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Fotogalerie',
  description: 'Fotky ze zápasů, turnajů a akcí NFC Lichnov.',
  // Filtered variants are the same list: one canonical URL.
  alternates: { canonical: '/galerie' },
}

type GalleryList = {
  teams: GalleryTeam[]
  /** Selected `teams.slug`; undefined for „Vše". */
  active: string | undefined
  /** Every published album, for the facts in the hero. */
  all: GallerySummary[]
  galleries: GallerySummary[]
}

async function loadList(requested: string | undefined): Promise<GalleryList | null> {
  try {
    const teams = await getGalleryTeams()
    // An unknown team shows every gallery rather than an empty page.
    const active = teams.find((team) => team.slug === requested)?.slug
    const [all, galleries] = await Promise.all([getGalleries(), getGalleries({ team: active })])
    return { teams, active, all, galleries }
  } catch (error) {
    console.error(error)
    return null
  }
}

/** Number of albums and photos (DESIGN.md v2, 7, Hero stránky). */
function heroFacts(galleries: GallerySummary[]): HeroFact[] {
  const photos = galleries.reduce((sum, gallery) => sum + gallery.photoCount, 0)
  return [
    { value: galleries.length, label: pluralForm(galleries.length, ['album', 'alba', 'alb']) },
    { value: photos, label: pluralForm(photos, ['fotka', 'fotky', 'fotek']) },
  ]
}

export default async function GalleriesPage({ searchParams }: PageProps<'/galerie'>) {
  const requested = firstParam((await searchParams).tym)?.trim() || undefined
  const list = await loadList(requested)

  return (
    <>
      <PageHeader
        eyebrow="Fotogalerie"
        title="Klub očima"
        accent="fotografií."
        lead="Zápasy, turnaje a akce v Lichnově, album po albu."
      >
        {list && list.all.length > 0 && (
          <div className="max-w-md">
            <HeroFacts facts={heroFacts(list.all)} />
          </div>
        )}
      </PageHeader>

      <Container className="flex flex-col gap-8 pb-16 md:pb-24">
        {!list ? (
          <ErrorState />
        ) : list.galleries.length === 0 ? (
          <EmptyState title="Zatím tu nejsou žádná alba">
            Fotky ze zápasů a akcí sem přidáváme průběžně. Podívejte se brzy znovu.
          </EmptyState>
        ) : (
          <>
            {list.teams.length > 0 && (
              <FilterLinks
                label="Týmy"
                options={[
                  { href: '/galerie', label: 'Vše', selected: list.active === undefined },
                  ...list.teams.map((team) => ({
                    href: `/galerie?tym=${encodeURIComponent(team.slug)}`,
                    label: team.name,
                    team: team.slug,
                    selected: list.active === team.slug,
                  })),
                ]}
              />
            )}
            <GalleryGrid galleries={list.galleries} featureFirst headingLevel={2} preloadFirst />
          </>
        )}
      </Container>
    </>
  )
}
