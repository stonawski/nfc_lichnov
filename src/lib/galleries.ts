import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import {
  ALBUM_PREVIEW_COUNT,
  type GalleryPhoto,
  galleryCover,
  galleryPreviews,
  pickRelatedGalleries,
} from '@/lib/gallery-view'
import type { SitemapPost } from '@/lib/sitemap-entries'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/supabase/types'

/**
 * Published galleries (`galleries.published = true`) and their photos. Galleries are curated
 * and published by the club in the admin. Queries are cached for five minutes, like the pages.
 */
const REVALIDATE_SECONDS = 300
/** Admin saves expire this tag (`updateTag`), so edits show up at once. */
export const GALLERIES_CACHE_TAG = 'galleries'
const CACHE_TAGS = [GALLERIES_CACHE_TAG]

/** Team of a gallery. Inactive teams have no page, so only active ones are linked. */
export type GalleryTeam = { slug: string; name: string; active: boolean; sortOrder: number | null }

export type GallerySummary = {
  id: string
  slug: string
  title: string
  /** `galleries.event_date`, the day of the match or event. Null when the admin left it empty. */
  eventDate: string | null
  publishedAt: string | null
  /** `cover_image`, else the first photo, else null for the field photo fallback. */
  coverImage: string | null
  /** Up to three photos for the album card, the cover first (`galleryPreviews`). */
  previewImages: string[]
  description: string | null
  photoCount: number
  team: GalleryTeam | null
}

export type Gallery = GallerySummary & {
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
        `id, slug, title, description, cover_image, event_date, published_at, ${TEAM_SELECT}, photos:gallery_images(count), first_photos:gallery_images(image_url)`,
      )
      .eq('published', true)
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('id', { ascending: true })
      .order('sort_order', { referencedTable: 'first_photos', ascending: true })
      .order('created_at', { referencedTable: 'first_photos', ascending: true })
      .order('id', { referencedTable: 'first_photos', ascending: true })
      .limit(ALBUM_PREVIEW_COUNT, { referencedTable: 'first_photos' })

    if (error) throw new Error(`Loading galleries failed: ${error.message}`)
    return data.map((row) => {
      const firstPhotos = row.first_photos.map((photo) => photo.image_url)
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description?.trim() || null,
        eventDate: row.event_date,
        publishedAt: row.published_at,
        coverImage: galleryCover(row.cover_image, firstPhotos[0] ?? null),
        previewImages: galleryPreviews(row.cover_image, firstPhotos),
        photoCount: row.photos[0]?.count ?? 0,
        team: toTeam(row.teams),
      }
    })
  },
  ['gallery-summaries-v2'],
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

/**
 * A gallery with its photos, by slug or id. Public pages pass the publishable-key client and
 * `publishedOnly`; the admin's preview passes the editor's client without it (RLS shows hidden
 * galleries to editors only).
 */
export async function queryGallery(
  client: SupabaseClient<Database>,
  by: { slug: string } | { id: string },
  { publishedOnly }: { publishedOnly: boolean },
): Promise<Gallery | null> {
  let query = client
    .from('galleries')
    .select(
      `id, slug, title, description, cover_image, event_date, published_at, ${TEAM_SELECT}, gallery_images(id, image_url, caption)`,
    )
  query = 'slug' in by ? query.eq('slug', by.slug) : query.eq('id', by.id)
  if (publishedOnly) query = query.eq('published', true)

  const { data, error } = await query
    .order('sort_order', { referencedTable: 'gallery_images', ascending: true })
    .order('created_at', { referencedTable: 'gallery_images', ascending: true })
    .order('id', { referencedTable: 'gallery_images', ascending: true })
    .limit(1)
    .maybeSingle()

  const label = 'slug' in by ? `"${by.slug}"` : by.id
  if (error) throw new Error(`Loading gallery ${label} failed: ${error.message}`)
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
    previewImages: galleryPreviews(
      data.cover_image,
      photos.slice(0, ALBUM_PREVIEW_COUNT).map((photo) => photo.url),
    ),
    photoCount: photos.length,
    team: toTeam(data.teams),
    photos,
  }
}

const loadGallery = unstable_cache(
  async (slug: string) => queryGallery(createClient(), { slug }, { publishedOnly: true }),
  ['gallery-v2'],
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

/** Published galleries for /sitemap.xml: only the slug, the flag and the two dates. */
export async function getSitemapGalleries(): Promise<SitemapPost[]> {
  const { data, error } = await createClient()
    .from('galleries')
    .select('slug, published, published_at, updated_at')
    .eq('published', true)
  if (error) throw new Error(`Loading galleries for the sitemap failed: ${error.message}`)
  return data.map((row) => ({
    slug: row.slug,
    published: row.published,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  }))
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
