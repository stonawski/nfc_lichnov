import 'server-only'

import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import { type GalleryPhoto, galleryCover, pickRelatedGalleries } from '@/lib/gallery-view'
import { createClient } from '@/lib/supabase/server'

/**
 * Published galleries (`galleries.published = true`) and their photos. Galleries are curated
 * and published by the club in the admin. Queries are cached for five minutes, like the pages.
 */
const REVALIDATE_SECONDS = 300
const CACHE_TAGS = ['galleries']

/** Team of a gallery. Inactive teams have no page, so only active ones are linked. */
export type GalleryTeam = { slug: string; name: string; active: boolean; sortOrder: number | null }

export type GallerySummary = {
  id: string
  slug: string
  title: string
  /** `galleries.event_date`, the day of the match or event. Null when the admin left it empty. */
  eventDate: string | null
  publishedAt: string | null
  /** `cover_image`, else the first photo, else null for the forest fallback. */
  coverImage: string | null
  photoCount: number
  team: GalleryTeam | null
}

export type Gallery = GallerySummary & {
  description: string | null
  /** By `sort_order`, then upload time. */
  photos: GalleryPhoto[]
}

const TEAM_SELECT = 'teams(slug, name, active, sort_order)'

type TeamRow = { slug: string; name: string; active: boolean; sort_order: number | null }

function toTeam(row: TeamRow | null): GalleryTeam | null {
  return row
    ? { slug: row.slug, name: row.name, active: row.active, sortOrder: row.sort_order }
    : null
}

const loadSummaries = unstable_cache(
  async (): Promise<GallerySummary[]> => {
    const { data, error } = await createClient()
      .from('galleries')
      .select(
        `id, slug, title, cover_image, event_date, published_at, ${TEAM_SELECT}, photos:gallery_images(count), first_photo:gallery_images(image_url)`,
      )
      .eq('published', true)
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('id', { ascending: true })
      .order('sort_order', { referencedTable: 'first_photo', ascending: true })
      .order('created_at', { referencedTable: 'first_photo', ascending: true })
      .order('id', { referencedTable: 'first_photo', ascending: true })
      .limit(1, { referencedTable: 'first_photo' })

    if (error) throw new Error(`Loading galleries failed: ${error.message}`)
    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      eventDate: row.event_date,
      publishedAt: row.published_at,
      coverImage: galleryCover(row.cover_image, row.first_photo[0]?.image_url ?? null),
      photoCount: row.photos[0]?.count ?? 0,
      team: toTeam(row.teams),
    }))
  },
  ['gallery-summaries'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

/**
 * Published galleries, newest event first (then newest publication). With `team`, only the
 * galleries of that `teams.slug`.
 */
export async function getGalleries({ team }: { team?: string } = {}): Promise<GallerySummary[]> {
  const galleries = await loadSummaries()
  return team ? galleries.filter((gallery) => gallery.team?.slug === team) : galleries
}

/** Teams with at least one published gallery, by `teams.sort_order`, for the /galerie filter. */
export async function getGalleryTeams(): Promise<GalleryTeam[]> {
  const teams = new Map<string, GalleryTeam>()
  for (const { team } of await loadSummaries()) {
    if (team && !teams.has(team.slug)) teams.set(team.slug, team)
  }
  return [...teams.values()].sort(
    (a, b) =>
      (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER) ||
      a.name.localeCompare(b.name, 'cs'),
  )
}

const loadGallery = unstable_cache(
  async (slug: string): Promise<Gallery | null> => {
    const { data, error } = await createClient()
      .from('galleries')
      .select(
        `id, slug, title, description, cover_image, event_date, published_at, ${TEAM_SELECT}, gallery_images(id, image_url, caption)`,
      )
      .eq('slug', slug)
      .eq('published', true)
      .order('sort_order', { referencedTable: 'gallery_images', ascending: true })
      .order('created_at', { referencedTable: 'gallery_images', ascending: true })
      .order('id', { referencedTable: 'gallery_images', ascending: true })
      .limit(1)
      .maybeSingle()

    if (error) throw new Error(`Loading gallery "${slug}" failed: ${error.message}`)
    if (!data) return null

    const photos = data.gallery_images.map((image) => ({
      id: image.id,
      url: image.image_url,
      caption: image.caption?.trim() || null,
    }))
    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      description: data.description?.trim() || null,
      eventDate: data.event_date,
      publishedAt: data.published_at,
      coverImage: galleryCover(data.cover_image, photos[0]?.url ?? null),
      photoCount: photos.length,
      team: toTeam(data.teams),
      photos,
    }
  },
  ['gallery'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

/** Published gallery by `galleries.slug` with its photos, or null. Drafts never resolve. */
export const getGalleryBySlug = cache(async (slug: string) => loadGallery(slug))

/** Up to `limit` other published galleries for „Další galerie", same team first. */
export async function getRelatedGalleries(
  gallery: Pick<GallerySummary, 'id' | 'team'>,
  limit: number,
): Promise<GallerySummary[]> {
  return pickRelatedGalleries(await loadSummaries(), gallery, limit)
}

/** Slugs of all published galleries, for prerendering the gallery pages. */
export async function getPublishedGallerySlugs(): Promise<string[]> {
  const { data, error } = await createClient()
    .from('galleries')
    .select('slug')
    .eq('published', true)
  if (error) throw new Error(`Loading published gallery slugs failed: ${error.message}`)
  return data.map((row) => row.slug)
}
