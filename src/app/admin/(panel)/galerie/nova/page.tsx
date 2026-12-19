import type { Metadata } from 'next'

import { BackLink } from '@/components/admin/back-link'
import { GalleryEditor } from '@/components/admin/gallery-editor'
import type { GalleryInput } from '@/lib/admin/gallery-form'
import { requireEditor } from '@/lib/admin/guard'
import { GALLERY_LIST_PATH, NEW_GALLERY_PATH } from '@/lib/admin/paths'
import { getTeamOptions } from '@/lib/admin/teams'

export const metadata: Metadata = { title: 'Nová galerie' }

export default async function NewGalleryPage() {
  const { supabase } = await requireEditor(NEW_GALLERY_PATH)
  const teams = await getTeamOptions(supabase, '')

  // The id exists before the first save, so photos can be uploaded to galleries/<id>/ at once.
  const initial: GalleryInput = {
    id: crypto.randomUUID(),
    title: '',
    slug: '',
    description: '',
    eventDate: '',
    teamId: '',
    published: false,
    coverImage: null,
    photos: [],
  }

  return (
    <>
      <BackLink href={GALLERY_LIST_PATH}>Galerie</BackLink>
      <div className="mt-2">
        <GalleryEditor initial={initial} isNew teams={teams} />
      </div>
    </>
  )
}
