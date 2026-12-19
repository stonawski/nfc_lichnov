'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useDeferredValue, useState } from 'react'

import { linkClass } from '@/components/admin/form'
import {
  adminRowClass,
  adminTableClass,
  adminTableFrameClass,
  adminTheadRowClass,
  adminTitleLinkClass,
} from '@/components/admin/news-table'
import { NewsPhoto } from '@/components/news/news-photo'
import { Chip } from '@/components/ui/chip'
import { EmptyState } from '@/components/ui/data-state'
import { SearchField } from '@/components/ui/field'
import type { AdminGallerySummary } from '@/lib/admin/gallery-list'
import { filterByTitle } from '@/lib/admin/news-list'
import { galleryEditPath, galleryPreviewPath } from '@/lib/admin/paths'
import { formatEventDate, galleryHref, isClubGalleryMedia, photoCount } from '@/lib/gallery-view'
import { type PluralForms, plural } from '@/lib/plural'

const GALLERIES: PluralForms = ['galerie', 'galerie', 'galerií']

export function GalleryStatusChip({ published }: { published: boolean }) {
  return published ? <Chip>Publikováno</Chip> : <Chip variant="status">Skrytá</Chip>
}

/**
 * Cover thumbnail, 4:3, radius sm. Club photos go through the image optimizer, never at full
 * size. Without a cover: the field photo on brand-900, like the public album card.
 */
function Thumbnail({ url }: { url: string | null }) {
  return (
    <div className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-sm bg-brand-900 md:w-24">
      {url ? (
        <Image
          src={url}
          alt=""
          fill
          sizes="96px"
          unoptimized={!isClubGalleryMedia(url)}
          className="object-cover"
        />
      ) : (
        <NewsPhoto src={null} sizes="96px" />
      )}
    </div>
  )
}

/** All galleries, newest first, with a title search (diacritics optional). */
export function GalleryTable({ galleries }: { galleries: AdminGallerySummary[] }) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const rows = filterByTitle(galleries, deferredQuery)

  return (
    <>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <SearchField
          id="hledat"
          label="Hledat podle názvu"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
          className="w-full max-w-[360px]"
        />
        <p role="status" className="type-small text-ink-500">
          {query
            ? `${plural(rows.length, GALLERIES)} z ${galleries.length}`
            : plural(galleries.length, GALLERIES)}
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={galleries.length === 0 ? 'Zatím tu nejsou žádné galerie.' : 'Nic nenalezeno.'}
          className="mt-6"
        >
          {galleries.length === 0
            ? 'První galerii přidáte tlačítkem „Nová galerie“.'
            : 'Názvu neodpovídá žádná galerie. Zkuste kratší nebo jiné slovo.'}
        </EmptyState>
      ) : (
        <div className={adminTableFrameClass}>
          <table className={adminTableClass}>
            <thead className="max-md:sr-only">
              <tr className={adminTheadRowClass}>
                <th scope="col" className="py-4 pr-4">
                  Galerie
                </th>
                <th scope="col" className="py-4 pr-4">
                  Tým
                </th>
                <th scope="col" className="py-4 pr-4">
                  Datum akce
                </th>
                <th scope="col" className="py-4 pr-4 text-right">
                  Fotky
                </th>
                <th scope="col" className="py-4 pr-4">
                  Stav
                </th>
                <th scope="col" className="py-4">
                  <span className="sr-only">Akce</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((gallery) => {
                const date = formatEventDate(gallery.eventDate)
                return (
                  <tr key={gallery.id} className={adminRowClass}>
                    <td className="col-span-2 md:py-3 md:pr-4">
                      <div className="flex items-center gap-4">
                        <Thumbnail url={gallery.coverImage} />
                        <div className="min-w-0">
                          <Link href={galleryEditPath(gallery.id)} className={adminTitleLinkClass}>
                            {gallery.title}
                          </Link>
                          <span className="mt-1 block text-ink-500 md:hidden">
                            {[gallery.team?.name, date, photoCount(gallery.photoCount)]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="hidden py-3 pr-4 md:table-cell">
                      {gallery.team?.name ?? <span className="text-ink-500">Celý klub</span>}
                    </td>
                    <td className="hidden py-3 pr-4 whitespace-nowrap tabular-nums md:table-cell">
                      {date ?? <span className="text-ink-500">Bez data</span>}
                    </td>
                    <td className="hidden py-3 pr-4 text-right tabular-nums md:table-cell">
                      {gallery.photoCount}
                    </td>
                    <td className="self-center md:py-3 md:pr-4">
                      <GalleryStatusChip published={gallery.published} />
                    </td>
                    <td className="self-center md:py-3">
                      <span className="flex justify-end gap-4 whitespace-nowrap">
                        <Link href={galleryEditPath(gallery.id)} className={linkClass}>
                          Upravit
                        </Link>
                        <a
                          href={
                            gallery.published
                              ? galleryHref(gallery)
                              : galleryPreviewPath(gallery.id)
                          }
                          target="_blank"
                          rel="noopener"
                          className={linkClass}
                        >
                          Zobrazit
                          <span className="sr-only">
                            {gallery.published ? ' na webu' : ' náhled skryté galerie'} (otevře se v
                            novém okně)
                          </span>
                        </a>
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
