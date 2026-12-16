import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Container } from '@/components/container'
import { GalleryGrid } from '@/components/galleries/gallery-grid'
import { GalleryPhotos } from '@/components/galleries/gallery-photos'
import { TeamChip } from '@/components/matches/team-chip'
import { PageHeader } from '@/components/page-header'
import { SectionHeader } from '@/components/section-header'
import { club } from '@/config/club'
import { teamColor } from '@/config/teams'
import {
  type GallerySummary,
  getGalleryBySlug,
  getPublishedGallerySlugs,
  getRelatedGalleries,
} from '@/lib/galleries'
import { formatEventDate, galleryHref, galleryMetaLine, photoCount } from '@/lib/gallery-view'
import { absoluteUrl } from '@/lib/site-url'

export const revalidate = 300

/** „Další galerie" under the photos. */
const RELATED_LIMIT = 3

/** Published galleries are prerendered; other slugs render on first visit and 404. */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    return (await getPublishedGallerySlugs()).map((slug) => ({ slug }))
  } catch (error) {
    console.error(error)
    return []
  }
}

export async function generateMetadata({
  params,
}: PageProps<'/galerie/[slug]'>): Promise<Metadata> {
  const gallery = await getGalleryBySlug((await params).slug)
  if (!gallery) notFound()

  const description =
    gallery.description ||
    `${gallery.title}: ${galleryMetaLine(gallery.eventDate, gallery.photoCount)}. Fotogalerie ${club.shortName}.`
  const url = galleryHref(gallery)
  const images = gallery.coverImage
    ? [{ url: absoluteUrl(gallery.coverImage), alt: gallery.title }]
    : undefined

  return {
    title: gallery.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      siteName: club.shortName,
      locale: 'cs_CZ',
      title: gallery.title,
      description,
      ...(images && { images }),
    },
    twitter: {
      card: 'summary_large_image',
      title: gallery.title,
      description,
      ...(images && { images }),
    },
  }
}

/** A failed query hides „Další galerie" instead of failing the page. */
async function loadRelated(gallery: GallerySummary): Promise<GallerySummary[]> {
  try {
    return await getRelatedGalleries(gallery, RELATED_LIMIT)
  } catch (error) {
    console.error(error)
    return []
  }
}

export default async function GalleryPage({ params }: PageProps<'/galerie/[slug]'>) {
  const gallery = await getGalleryBySlug((await params).slug)
  if (!gallery) notFound()

  const related = await loadRelated(gallery)
  const date = formatEventDate(gallery.eventDate)
  const { team } = gallery
  const teamChip = team && (
    <TeamChip
      team={{ slug: team.slug, name: team.name, color: teamColor(team.slug) }}
      className={
        team.active
          ? 'group-hover:bg-forest group-hover:text-paper motion-safe:transition-colors'
          : ''
      }
    />
  )

  return (
    <>
      <PageHeader
        eyebrow="Fotogalerie"
        title={gallery.title}
        meta={
          <p className="mt-3 text-small text-ink/70">
            {date && gallery.eventDate && (
              <>
                <time dateTime={gallery.eventDate}>{date}</time>
                {' · '}
              </>
            )}
            {photoCount(gallery.photoCount)}
          </p>
        }
        lead={gallery.description ?? undefined}
      >
        {team && (
          <div className="mt-6">
            {team.active ? (
              // Inactive teams have no page.
              <Link href={`/tymy/${encodeURIComponent(team.slug)}`} className="group inline-flex">
                <span className="sr-only">Tým </span>
                {teamChip}
              </Link>
            ) : (
              teamChip
            )}
          </div>
        )}
      </PageHeader>

      <Container className="pb-16 md:pb-24">
        {gallery.photos.length > 0 ? (
          <GalleryPhotos title={gallery.title} photos={gallery.photos} />
        ) : (
          <p className="text-body-lg">V galerii zatím nejsou žádné fotky.</p>
        )}
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="dalsi-galerie" className="bg-paper-2 py-12 md:py-16">
          <Container>
            <SectionHeader
              id="dalsi-galerie"
              title="Další galerie"
              link={{ href: '/galerie', label: 'Všechny galerie' }}
            />
            <GalleryGrid galleries={related} className="mt-6 md:mt-8" />
          </Container>
        </section>
      )}
    </>
  )
}
