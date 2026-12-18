import 'server-only'

import { type GalleryInput, toEventDateInput } from '@/lib/admin/gallery-form'
import { type AdminGallerySummary, sortGalleriesNewestFirst } from '@/lib/admin/gallery-list'
import type { AuthClient } from '@/lib/admin/guard'
import { type Gallery, queryGallery } from '@/lib/galleries'
import { galleryCover } from '@/lib/gallery-view'

/**
 * Admin reads of `galleries` and `gallery_images`, always with the editor's client: RLS shows
 * hidden galleries to editors only. Never cached, the admin always sees the current state.
 */

/** Rows read per gallery. More than the editor accepts (`PHOTOS_MAX`), so none go missing. */
export const PHOTO_ROWS_LIMIT = 1000

/** Every gallery, published or hidden, newest first. */
export async function listGalleries(supabase: AuthClient): Promise<AdminGallerySummary[]> {
  const { data, error } = await supabase
    .from('galleries')
    .select(
      'id, title, slug, published, event_date, published_at, created_at, cover_image, teams(name), photos:gallery_images(count), first_photo:gallery_images(image_url)',
    )
    .order('sort_order', { referencedTable: 'first_photo', ascending: true })
    .order('created_at', { referencedTable: 'first_photo', ascending: true })
    .order('id', { referencedTable: 'first_photo', ascending: true })
    .limit(1, { referencedTable: 'first_photo' })

  if (error) throw new Error(`Loading galleries for the admin failed: ${error.message}`)
  return sortGalleriesNewestFirst(
    data.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      published: row.published === true,
      eventDate: row.event_date,
      publishedAt: row.published_at,
      createdAt: row.created_at,
      coverImage: galleryCover(row.cover_image, row.first_photo[0]?.image_url ?? null),
      photoCount: row.photos[0]?.count ?? 0,
      team: row.teams ? { name: row.teams.name } : null,
    })),
  )
}

export type GalleryCounts = { published: number; hidden: number }

export async function getGalleryCounts(supabase: AuthClient): Promise<GalleryCounts> {
  const count = (published: boolean) =>
    supabase
      .from('galleries')
      .select('id', { count: 'exact', head: true })
      .eq('published', published)
  const [published, hidden] = await Promise.all([count(true), count(false)])
  for (const result of [published, hidden]) {
    if (result.error) throw new Error(`Counting galleries failed: ${result.error.message}`)
  }
  return { published: published.count ?? 0, hidden: hidden.count ?? 0 }
}

/** A saved gallery as the editor form starts from it. */
export type EditableGallery = {
  input: GalleryInput
  /** The stored cover is not one of the photos; the form starts without it. */
  coverDropped: boolean
}

export async function getGalleryForEdit(
  supabase: AuthClient,
  id: string,
): Promise<EditableGallery | null> {
  const [gallery, photos] = await Promise.all([
    supabase
      .from('galleries')
      .select('id, title, slug, description, event_date, team_id, published, cover_image')
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('gallery_images')
      .select('id, image_url, caption')
      .eq('gallery_id', id)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(0, PHOTO_ROWS_LIMIT - 1),
  ])

  if (gallery.error) throw new Error(`Loading gallery ${id} failed: ${gallery.error.message}`)
  if (photos.error) throw new Error(`Loading photos of ${id} failed: ${photos.error.message}`)
  const row = gallery.data
  if (!row) return null

  const items = photos.data.map((photo) => ({
    id: photo.id,
    url: photo.image_url,
    caption: photo.caption ?? '',
  }))
  const storedCover = row.cover_image?.trim() || null
  const coverKept = storedCover !== null && items.some((photo) => photo.url === storedCover)

  return {
    input: {
      id: row.id,
      title: row.title,
      slug: row.slug,
      description: row.description ?? '',
      eventDate: toEventDateInput(row.event_date),
      teamId: row.team_id ?? '',
      published: row.published === true,
      coverImage: coverKept ? storedCover : null,
      photos: items,
    },
    coverDropped: storedCover !== null && !coverKept,
  }
}

/** Any gallery by id for the editors' preview, hidden ones included. */
export async function getGalleryPreview(
  supabase: AuthClient,
  id: string,
): Promise<(Gallery & { published: boolean }) | null> {
  const [gallery, status] = await Promise.all([
    queryGallery(supabase, { id }, { publishedOnly: false }),
    supabase.from('galleries').select('published').eq('id', id).maybeSingle(),
  ])
  if (status.error) throw new Error(`Loading gallery ${id} failed: ${status.error.message}`)
  if (!gallery) return null
  return { ...gallery, published: status.data?.published === true }
}
