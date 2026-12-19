import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Notice, noticeLinkClass } from '@/components/admin/form'
import { GalleryPhotos } from '@/components/galleries/gallery-photos'
import { EmptyState } from '@/components/ui/data-state'
import { isUuid } from '@/lib/admin/article-form'
import { getGalleryPreview } from '@/lib/admin/galleries'
import { requireEditor } from '@/lib/admin/guard'
import { galleryEditPath, galleryPreviewPath } from '@/lib/admin/paths'
import { formatEventDate, galleryHref, photoCount } from '@/lib/gallery-view'

export const metadata: Metadata = { title: 'Náhled galerie' }

/**
 * Editors-only preview of a saved gallery, hidden ones included: the photo grid and lightbox of
 * the public page, read with the editor's session (RLS hides them from everyone else).
 */
export default async function GalleryPreviewPage({
  params,
}: PageProps<'/admin/galerie/[id]/nahled'>) {
  const { id } = await params
  const { supabase } = await requireEditor(galleryPreviewPath(id))
  if (!isUuid(id)) notFound()

  const gallery = await getGalleryPreview(supabase, id)
  if (!gallery) notFound()
  const date = formatEventDate(gallery.eventDate)

  return (
    <>
      <Notice tone="info">
        {gallery.published ? (
          <>
            Náhled uložené verze. Galerie je zveřejněná na{' '}
            <a href={galleryHref(gallery)} className={noticeLinkClass}>
              {galleryHref(gallery)}
            </a>
            .
          </>
        ) : (
          'Náhled skryté galerie. Na webu není, vidí ji jen správci.'
        )}{' '}
        <Link href={galleryEditPath(id)} className={noticeLinkClass}>
          Upravit
        </Link>
      </Notice>

      <header className="mt-8 mb-8 md:mb-10">
        <p className="mb-3 type-eyebrow text-brand-600">Fotogalerie</p>
        <h1 className="type-h2 text-brand-900">{gallery.title}</h1>
        <p className="mt-3 type-small text-ink-500">
          {[gallery.team?.name, date, photoCount(gallery.photoCount)].filter(Boolean).join(' · ')}
        </p>
        {gallery.description && (
          <p className="mt-4 max-w-[60ch] type-lead">{gallery.description}</p>
        )}
      </header>

      {gallery.photos.length > 0 ? (
        <GalleryPhotos title={gallery.title} photos={gallery.photos} />
      ) : (
        <EmptyState title="Galerie je zatím prázdná.">
          Fotky přidáte v úpravě galerie. Náhled ukazuje uloženou verzi.
        </EmptyState>
      )}
    </>
  )
}
