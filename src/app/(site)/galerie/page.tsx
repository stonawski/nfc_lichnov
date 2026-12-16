import type { Metadata } from 'next'

import { Container } from '@/components/container'
import { FilterLinks } from '@/components/filter-links'
import { GalleryGrid } from '@/components/galleries/gallery-grid'
import { PageHeader } from '@/components/page-header'
import {
  type GallerySummary,
  type GalleryTeam,
  getGalleries,
  getGalleryTeams,
} from '@/lib/galleries'
import { firstParam } from '@/lib/news-view'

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
  galleries: GallerySummary[]
}

async function loadList(requested: string | undefined): Promise<GalleryList | null> {
  try {
    const teams = await getGalleryTeams()
    // An unknown team shows every gallery rather than an empty page.
    const active = teams.find((team) => team.slug === requested)?.slug
    return { teams, active, galleries: await getGalleries({ team: active }) }
  } catch (error) {
    console.error(error)
    return null
  }
}

export default async function GalleriesPage({ searchParams }: PageProps<'/galerie'>) {
  const requested = firstParam((await searchParams).tym)?.trim() || undefined
  const list = await loadList(requested)

  return (
    <>
      <PageHeader title="Fotogalerie" lead="Zápasy, turnaje a akce v Lichnově." />
      <Container className="pb-16 md:pb-24">
        {!list ? (
          <p>Galerie se teď nepodařilo načíst.</p>
        ) : (
          <>
            {list.teams.length > 0 && (
              <div className="mb-8 md:mb-10">
                <FilterLinks
                  label="Týmy"
                  options={[
                    { href: '/galerie', label: 'Vše', selected: list.active === undefined },
                    ...list.teams.map((team) => ({
                      href: `/galerie?tym=${encodeURIComponent(team.slug)}`,
                      label: team.name,
                      selected: list.active === team.slug,
                    })),
                  ]}
                />
              </div>
            )}
            {list.galleries.length > 0 ? (
              <GalleryGrid galleries={list.galleries} headingLevel={2} preloadFirst />
            ) : (
              <p className="text-body-lg">Zatím tu nejsou žádné galerie.</p>
            )}
          </>
        )}
      </Container>
    </>
  )
}
