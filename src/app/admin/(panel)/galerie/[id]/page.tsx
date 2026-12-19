import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BackLink } from '@/components/admin/back-link'
import { GalleryEditor } from '@/components/admin/gallery-editor'
import { isUuid } from '@/lib/admin/article-form'
import { getGalleryForEdit } from '@/lib/admin/galleries'
import { requireEditor } from '@/lib/admin/guard'
import { GALLERY_LIST_PATH, galleryEditPath } from '@/lib/admin/paths'
import { getTeamOptions } from '@/lib/admin/teams'
import { firstParam } from '@/lib/news-view'

export const metadata: Metadata = { title: 'Úprava galerie' }

export default async function EditGalleryPage({
  params,
  searchParams,
}: PageProps<'/admin/galerie/[id]'>) {
  const { id } = await params
  const { supabase } = await requireEditor(galleryEditPath(id))
  if (!isUuid(id)) notFound()

  const gallery = await getGalleryForEdit(supabase, id)
  if (!gallery) notFound()
  const { input, coverDropped } = gallery
  const [teams, query] = await Promise.all([getTeamOptions(supabase, input.teamId), searchParams])

  return (
    <>
      <BackLink href={GALLERY_LIST_PATH}>Galerie</BackLink>
      <div className="mt-2">
        <GalleryEditor
          // A different gallery (or a fresh load) starts a fresh form.
          key={input.id}
          initial={input}
          isNew={false}
          teams={teams}
          coverDropped={coverDropped}
          justSaved={firstParam(query.ulozeno) === '1'}
        />
      </div>
    </>
  )
}
