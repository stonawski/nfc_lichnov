import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { GalleryGrid } from '@/components/galleries/gallery-grid'
import { JsonLd } from '@/components/json-ld'
import { GalleryPhotos } from '@/components/galleries/gallery-photos'
import { ButtonLink } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/data-state'
import { PhotoBackdrop, PhotoBackdropBelow } from '@/components/ui/photo-backdrop'
import { SectionHeading } from '@/components/ui/section-heading'
import { club } from '@/config/club'
import {
  type Gallery,
  type GallerySummary,
  getGalleryBySlug,
  getPublishedGallerySlugs,
  getRelatedGalleries,
} from '@/lib/galleries'
import { galleryHref, galleryMetaLine, galleryPageTitle } from '@/lib/gallery-view'
import { breadcrumbJsonLd } from '@/lib/json-ld'
import { metaDescription } from '@/lib/seo'
import { SITE_URL } from '@/lib/site-url'
import { bindShortWords } from '@/lib/typography'

export const revalidate = 300

/** „Další alba" under the photos. */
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
    metaDescription(gallery.description) ||
    `${gallery.title}: ${galleryMetaLine(gallery.eventDate, gallery.photoCount)}. Fotogalerie ${club.shortName}.`
  const url = galleryHref(gallery)
  const title = galleryPageTitle(gallery.title)

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      siteName: club.shortName,
      locale: 'cs_CZ',
      title,
      description,
      // No `images`: opengraph-image.tsx in this folder draws the card with the cover.
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

/** A failed query hides „Další alba" instead of failing the page. */
async function loadRelated(gallery: GallerySummary): Promise<GallerySummary[]> {
  try {
    return await getRelatedGalleries(gallery, RELATED_LIMIT)
  } catch (error) {
    console.error(error)
    return []
  }
}

/** The album's team as a dark chip with its dot; active teams link to their page. */
function TeamLink({ team }: { team: NonNullable<Gallery['team']> }) {
  if (!team.active) {
    // Inactive teams have no page.
    return (
      <Chip variant="dark" team={team.slug}>
        {team.name}
      </Chip>
    )
  }
  return (
    <Link
      href={`/tymy/${encodeURIComponent(team.slug)}`}
      className="group inline-flex min-h-11 items-center rounded-full focus-visible:outline-white"
    >
      <span className="sr-only">Tým </span>
      <Chip
        variant="dark"
        team={team.slug}
        className="group-hover:bg-white/16 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"
      >
        {team.name}
      </Chip>
    </Link>
  )
}

/**
 * Album hero (DESIGN.md v2, 5.1 and 7, Galerie): the field photo with the dark veils on brand-900,
 * moved up under the floating header. „Zpět na galerie", eyebrow mint, H1 white, date and photo
 * count in on-dark-muted, the description in white and the team chip. From 1024 px the text keeps
 * to the left 52 %, where the veil covers the photo by at least 66 % (5.3, white text); below
 * 1024 px the photo shows under the text block.
 */
function AlbumHero({ gallery }: { gallery: Gallery }) {
  return (
    <header className="relative isolate -mt-21 overflow-hidden bg-brand-900 text-white sm:-mt-22">
      <PhotoBackdrop tone="dark" />
      <Container className="pt-33 pb-12 sm:pt-34 md:pt-42 md:pb-16">
        <div className="flex flex-col items-start lg:max-w-[52%]">
          <ButtonLink href="/galerie" variant="ghost" size="sm" iconStart={ArrowLeft}>
            Zpět na galerie
          </ButtonLink>
          <p className="mt-8 type-eyebrow text-mint md:mt-10">Fotogalerie</p>
          <h1 className="mt-3 type-h1 text-balance break-words hyphens-auto">
            {bindShortWords(gallery.title)}
          </h1>
          <p className="mt-5 type-small text-on-dark-muted tabular-nums">
            {galleryMetaLine(gallery.eventDate, gallery.photoCount)}
          </p>
          {gallery.description && (
            <p className="mt-6 max-w-[60ch] type-lead text-white">
              {bindShortWords(gallery.description)}
            </p>
          )}
          {gallery.team && (
            <div className="mt-5">
              <TeamLink team={gallery.team} />
            </div>
          )}
        </div>
      </Container>
      <PhotoBackdropBelow tone="dark" />
      <div aria-hidden="true" className="h-40 sm:h-52 lg:hidden" />
    </header>
  )
}

export default async function GalleryPage({ params }: PageProps<'/galerie/[slug]'>) {
  const gallery = await getGalleryBySlug((await params).slug)
  if (!gallery) notFound()

  const related = await loadRelated(gallery)

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: 'Fotogalerie', path: '/galerie' },
            { name: gallery.title, path: galleryHref(gallery) },
          ],
          SITE_URL,
        )}
      />
      <AlbumHero gallery={gallery} />

      <section aria-labelledby="fotky" className="bg-white">
        <Container className="py-12 md:py-16 lg:py-20">
          <h2 id="fotky" className="sr-only">
            Fotky
          </h2>
          {gallery.photos.length > 0 ? (
            <GalleryPhotos title={gallery.title} photos={gallery.photos} />
          ) : (
            <EmptyState title="V albu zatím nejsou fotky">
              Fotky sem přidáme, jakmile je správce webu nahraje.
            </EmptyState>
          )}
        </Container>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="dalsi-alba" className="bg-sand-100 py-16 md:py-24">
          <Container>
            <SectionHeading
              id="dalsi-alba"
              eyebrow="Fotogalerie"
              title="Další alba"
              link={{ href: '/galerie', label: 'Všechna alba' }}
            />
            <GalleryGrid galleries={related} className="mt-8" />
          </Container>
        </section>
      )}
    </>
  )
}
