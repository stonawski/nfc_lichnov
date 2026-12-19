import { Building2, CalendarDays, Goal, MapPin, Phone, Shield, UsersRound } from 'lucide-react'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Suspense } from 'react'

import { DarkPanel } from '@/components/club/dark-panel'
import { GalleryMoment, type MomentAlbum } from '@/components/home/gallery-moment'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { InfoTile } from '@/components/ui/info-tile'
import { HeroFacts, PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { club, clubMapUrl, clubPhoneHref } from '@/config/club'
import {
  AREAL_GALLERY_SLUG,
  arealFacts,
  arealGrounds,
  arealLead,
  arealPhotos,
  arealVisit,
} from '@/content/areal'
import { getGalleries } from '@/lib/galleries'
import { galleryHref, galleryMetaLine } from '@/lib/gallery-view'
import { loadOrNull } from '@/lib/load-or-null'

// The album „Areál" comes from Supabase (published galleries, cached for five minutes).
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Sportovní areál',
  alternates: { canonical: '/klub/areal' },
  description:
    'Stadion NFC Lichnov: travnaté hřiště 98 × 66 m, částečně krytá tribuna a kapacita 1 000 diváků. Adresa Lichnov 286, mapa a fotky areálu.',
}

const GROUNDS_ID = 'zazemi'
const PHOTOS_ID = 'fotky-arealu'
const VISIT_ID = 'kde-nas-najdete'

/** „Lichnov 286, 742 75 Lichnov": postcode and town stay on one line, a break goes after the comma. */
const address = `${club.address.street}, ${club.address.zip.replace(' ', ' ')} ${club.address.city}`

/** „49.5681739 N, 18.1676489 E", ready to paste into a navigation app. */
const gps = `${club.gps.lat} N, ${club.gps.lng} E`

/** The album „Areál" with a cover, null when it is missing or empty, „error" when loading failed. */
async function loadAlbum(): Promise<MomentAlbum | null | 'error'> {
  const galleries = await loadOrNull(() => getGalleries())
  if (galleries === null) return 'error'
  const gallery = galleries.find((entry) => entry.slug === AREAL_GALLERY_SLUG)
  if (!gallery?.coverImage || gallery.photoCount === 0) return null
  return {
    slug: gallery.slug,
    title: gallery.title,
    href: galleryHref(gallery),
    cover: gallery.coverImage,
    meta: galleryMetaLine(gallery.eventDate, gallery.photoCount),
  }
}

/** Heading and a state box, for loading, empty and error. */
function PhotosFallback({ children }: { children: ReactNode }) {
  return (
    <>
      <SectionHeading
        id={PHOTOS_ID}
        eyebrow="Fotogalerie"
        title="Stadion"
        accent="zblízka."
        link={{ href: '/galerie', label: 'Fotogalerie' }}
      />
      <div className="mt-8">{children}</div>
    </>
  )
}

async function Photos() {
  const album = await loadAlbum()
  if (album === 'error') {
    return (
      <PhotosFallback>
        <ErrorState />
      </PhotosFallback>
    )
  }
  if (album === null) {
    return (
      <PhotosFallback>
        <EmptyState title="Fotky areálu chystáme">
          Album se stadionem sem přidáme brzy. Do té doby najdete fotky ze zápasů ve fotogalerii.
        </EmptyState>
      </PhotosFallback>
    )
  }
  return (
    <GalleryMoment
      albums={[album]}
      titleId={PHOTOS_ID}
      title="Stadion"
      accent="zblízka."
      text={arealPhotos.text}
      link={{ href: album.href, label: 'Otevřít album' }}
    />
  )
}

export default function ArealPage() {
  return (
    <>
      <PageHeader eyebrow="Sportovní areál" title="Stadion" accent="NFC Lichnov." lead={arealLead}>
        <HeroFacts facts={arealFacts} />
      </PageHeader>

      {/* No surface of its own: below 1024 px the hero photo runs on behind the panel's top. */}
      <Container as="section" aria-labelledby={GROUNDS_ID} className="pb-16 md:pb-24">
        <DarkPanel
          id={GROUNDS_ID}
          eyebrow="Zázemí"
          title="Hřiště, tribuna,"
          accent="zavlažování."
          text={<p>{arealGrounds.text}</p>}
          aside={
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoTile
                onDark
                icon={Building2}
                label="Vlastník areálu"
                value={arealGrounds.tiles.owner}
              />
              <InfoTile onDark icon={UsersRound} label="Tribuna" value={arealGrounds.tiles.stand} />
              <InfoTile onDark icon={Goal} label="Trávník" value={arealGrounds.tiles.pitch} />
              <InfoTile onDark icon={Shield} label="Za brankami" value={arealGrounds.tiles.goals} />
            </div>
          }
        />
      </Container>

      <section aria-labelledby={PHOTOS_ID} className="bg-white py-16 md:py-24">
        <Container width="narrow">
          <Suspense
            fallback={
              <PhotosFallback>
                <Skeleton shape="card" count={1} cardClassName="h-108" />
              </PhotosFallback>
            }
          >
            <Photos />
          </Suspense>
        </Container>
      </section>

      <section aria-labelledby={VISIT_ID} className="bg-sand-100 py-16 md:py-24">
        <Container>
          <SectionHeading
            id={VISIT_ID}
            eyebrow="Kde nás najdete"
            title="Cesta"
            accent="na hřiště."
            lead={arealVisit.lead}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3 lg:gap-6">
            <InfoTile icon={MapPin} label="Adresa" value={address}>
              <span className="block type-meta text-ink-500 tabular-nums">GPS {gps}</span>
              <ButtonLink href={clubMapUrl} external variant="link" size="sm">
                Otevřít na Mapy.cz
              </ButtonLink>
            </InfoTile>
            <InfoTile
              icon={CalendarDays}
              label="Kdy se hraje"
              value="Program zápasů"
              href="/zapasy"
            />
            <InfoTile icon={Phone} label="Telefon" value={club.phone} href={clubPhoneHref} />
          </div>
        </Container>
      </section>
    </>
  )
}
