import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Notice } from '@/components/admin/form'
import { GalleryPhotos } from '@/components/galleries/gallery-photos'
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
            <a href={galleryHref(gallery)} className="font-bold underline underline-offset-4">
              {galleryHref(gallery)}
            </a>
            .
          </>
        ) : (
          'Náhled skryté galerie. Na webu není, vidí ji jen správci.'
        )}{' '}
        <Link href={galleryEditPath(id)} className="font-bold underline underline-offset-4">
          Upravit
        </Link>
      </Notice>

      <header className="mt-8 mb-8 md:mb-10">
        <p className="mb-4 text-eyebrow text-green-deep">Fotogalerie</p>
        <h1 className="text-display-lg text-forest">{gallery.title}</h1>
        <p className="mt-3 text-small text-ink/70">
          {[gallery.team?.name, date, photoCount(gallery.photoCount)].filter(Boolean).join(' · ')}
        </p>
        {gallery.description && (
          <p className="mt-4 max-w-[60ch] text-body-lg">{gallery.description}</p>
        )}
      </header>

      {gallery.photos.length > 0 ? (
        <GalleryPhotos title={gallery.title} photos={gallery.photos} />
      ) : (
        <p className="text-body-lg">V galerii zatím nejsou žádné fotky.</p>
      )}
    </>
  )
}
