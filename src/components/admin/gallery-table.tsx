'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useDeferredValue, useState } from 'react'

import { inputClass } from '@/components/admin/form'
import { Chip } from '@/components/chip'
import { PhotoFallback } from '@/components/photo-fallback'
import type { AdminGallerySummary } from '@/lib/admin/gallery-list'
import { filterByTitle } from '@/lib/admin/news-list'
import { galleryEditPath, galleryPreviewPath } from '@/lib/admin/paths'
import { formatEventDate, galleryHref, isClubGalleryMedia, photoCount } from '@/lib/gallery-view'
import { type PluralForms, plural } from '@/lib/plural'

const GALLERIES: PluralForms = ['galerie', 'galerie', 'galerií']

export function GalleryStatusChip({ published }: { published: boolean }) {
  return published ? <Chip>Publikováno</Chip> : <Chip variant="outline">Skrytá</Chip>
}

const actionClass =
  'font-bold underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current'

/** Cover thumbnail, 4:3. Club photos go through the image optimizer, never at full size. */
function Thumbnail({ url }: { url: string | null }) {
  return (
    <div className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden bg-forest md:w-24">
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
        <PhotoFallback />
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
        <div className="w-full max-w-[360px]">
          <label htmlFor="hledat" className="text-eyebrow text-ink/80">
            Hledat podle názvu
          </label>
          <input
            id="hledat"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            className={`${inputClass} mt-2`}
          />
        </div>
        <p role="status" className="text-small text-ink/70">
          {query
            ? `${plural(rows.length, GALLERIES)} z ${galleries.length}`
            : plural(galleries.length, GALLERIES)}
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-8 border-t border-line pt-6">
          {galleries.length === 0
            ? 'Zatím tu nejsou žádné galerie.'
            : 'Názvu neodpovídá žádná galerie.'}
        </p>
      ) : (
        <table className="mt-6 w-full border-collapse text-left text-small">
          <thead className="max-md:sr-only">
            <tr className="border-b-2 border-forest text-eyebrow text-ink/80">
              <th scope="col" className="py-3 pr-4">
                Galerie
              </th>
              <th scope="col" className="py-3 pr-4">
                Tým
              </th>
              <th scope="col" className="py-3 pr-4">
                Datum akce
              </th>
              <th scope="col" className="py-3 pr-4 text-right">
                Fotky
              </th>
              <th scope="col" className="py-3 pr-4">
                Stav
              </th>
              <th scope="col" className="py-3">
                <span className="sr-only">Akce</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((gallery) => {
              const date = formatEventDate(gallery.eventDate)
              return (
                <tr
                  key={gallery.id}
                  className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-b border-line py-3 md:table-row md:py-0"
                >
                  <td className="col-span-2 md:py-3 md:pr-4">
                    <div className="flex items-center gap-4">
                      <Thumbnail url={gallery.coverImage} />
                      <div className="min-w-0">
                        <Link
                          href={galleryEditPath(gallery.id)}
                          className="text-[17px] font-bold text-forest hover:underline"
                        >
                          {gallery.title}
                        </Link>
                        <span className="mt-1 block text-ink/70 md:hidden">
                          {[gallery.team?.name, date, photoCount(gallery.photoCount)]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="hidden py-3 pr-4 md:table-cell">
                    {gallery.team?.name ?? <span className="text-ink/70">Celý klub</span>}
                  </td>
                  <td className="hidden py-3 pr-4 whitespace-nowrap md:table-cell">
                    {date ?? <span className="text-ink/70">Bez data</span>}
                  </td>
                  <td className="hidden py-3 pr-4 text-right tabular-nums md:table-cell">
                    {gallery.photoCount}
                  </td>
                  <td className="md:py-3 md:pr-4">
                    <GalleryStatusChip published={gallery.published} />
                  </td>
                  <td className="self-center md:py-3">
                    <span className="flex justify-end gap-4 whitespace-nowrap">
                      <Link href={galleryEditPath(gallery.id)} className={actionClass}>
                        Upravit
                      </Link>
                      <a
                        href={
                          gallery.published ? galleryHref(gallery) : galleryPreviewPath(gallery.id)
                        }
                        target="_blank"
                        rel="noopener"
                        className={actionClass}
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
      )}
    </>
  )
}
