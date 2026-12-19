/**
 * The gallery editor's rules, shared by the form (instant feedback) and the server actions (the
 * authority). Pure: no I/O, unit tested.
 *
 * Columns follow the previous admin: `galleries` (title, slug, description, event_date,
 * team_id, cover_image, published, published_at) and `gallery_images` (image_url, caption,
 * sort_order). `galleries.sort_order` is left alone, the public site does not use it.
 */

import {
  HEIC_PROBLEM,
  IMAGE_MAX_BYTES,
  IMAGE_TYPES,
  SLUG_MAX,
  SLUG_PATTERN,
  isHeicFile,
  isUuid,
} from '@/lib/admin/article-form'
import { pragueDayKey } from '@/lib/kickoff'

export const GALLERY_TITLE_MAX = 200
export const GALLERY_DESCRIPTION_MAX = 2000
export const CAPTION_MAX = 300
export const PHOTOS_MAX = 500

/** One `gallery_images` row as the form holds it. New rows get their uuid in the browser. */
export type GalleryPhotoInput = { id: string; url: string; caption: string }

/** Everything the editor sends on save. Empty strings mean "none". */
export type GalleryInput = {
  id: string
  title: string
  slug: string
  description: string
  /** "2026-10-12", or empty. */
  eventDate: string
  teamId: string
  published: boolean
  /** One of the photos' URLs, or null for "the first photo" (the public fallback). */
  coverImage: string | null
  photos: GalleryPhotoInput[]
}

export type GalleryField =
  'title' | 'slug' | 'description' | 'eventDate' | 'teamId' | 'coverImage' | 'photos'

export type GalleryFieldErrors = Partial<Record<GalleryField, string>>

/** Columns of `galleries` the editor writes, except `published_at` (see `publishedAtFor`). */
export type GalleryRow = {
  title: string
  slug: string
  description: string | null
  event_date: string | null
  team_id: string | null
  cover_image: string | null
  published: boolean
}

/** A photo as the save writes it. */
export type PhotoRow = { id: string; image_url: string; caption: string | null; sort_order: number }

const isString = (value: unknown): value is string => typeof value === 'string'

/**
 * The editor's payload from an untrusted source (a server action argument), or null when its
 * shape is wrong. Values are checked by `validateGallery`.
 */
export function parseGalleryInput(raw: unknown): GalleryInput | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Record<string, unknown>
  const strings = ['id', 'title', 'slug', 'description', 'eventDate', 'teamId']
  if (!strings.every((key) => isString(value[key]))) return null
  if (value.coverImage !== null && !isString(value.coverImage)) return null
  if (typeof value.published !== 'boolean' || !Array.isArray(value.photos)) return null

  const photos: GalleryPhotoInput[] = []
  for (const item of value.photos as unknown[]) {
    if (!item || typeof item !== 'object') return null
    const { id, url, caption } = item as Record<string, unknown>
    if (!isString(id) || !isString(url) || !isString(caption)) return null
    photos.push({ id, url, caption })
  }

  return {
    id: value.id as string,
    title: value.title as string,
    slug: value.slug as string,
    description: value.description as string,
    eventDate: value.eventDate as string,
    teamId: value.teamId as string,
    published: value.published,
    coverImage: value.coverImage as string | null,
    photos,
  }
}

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** Whether `value` is a real day as "YYYY-MM-DD" (no 31 February). */
export function isCalendarDate(value: string): boolean {
  const match = CALENDAR_DATE.exec(value)
  if (!match) return false
  const [year, month, day] = match.slice(1).map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

/**
 * Stored `galleries.event_date` as the value of an `<input type="date">`: a plain day stays as
 * it is, a timestamp becomes its day in Prague, anything else is empty.
 */
export function toEventDateInput(stored: string | null): string {
  if (!stored) return ''
  if (isCalendarDate(stored)) return stored
  const time = Date.parse(stored)
  return Number.isNaN(time) ? '' : pragueDayKey(new Date(time))
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

/** Caption as stored: trimmed, one line, null when empty. */
export function normaliseCaption(caption: string): string | null {
  return caption.replace(/\s+/g, ' ').trim() || null
}

export type GalleryValidation =
  { ok: true; row: GalleryRow; photos: PhotoRow[] } | { ok: false; errors: GalleryFieldErrors }

/** Checks the editor's values and maps them to `galleries` and `gallery_images` columns. */
export function validateGallery(input: GalleryInput): GalleryValidation {
  const errors: GalleryFieldErrors = {}
  const title = input.title.trim()
  const slug = input.slug.trim()
  const description = input.description.replace(/\r\n?/g, '\n').trim()

  if (!title) errors.title = 'Vyplňte název.'
  else if (title.length > GALLERY_TITLE_MAX) {
    errors.title = `Název může mít nejvýše ${GALLERY_TITLE_MAX} znaků.`
  }

  if (!slug) errors.slug = 'Vyplňte adresu galerie.'
  else if (slug.length > SLUG_MAX) errors.slug = `Adresa může mít nejvýše ${SLUG_MAX} znaků.`
  else if (!SLUG_PATTERN.test(slug)) {
    errors.slug = 'Adresa smí obsahovat jen malá písmena bez diakritiky, číslice a pomlčky.'
  }

  if (description.length > GALLERY_DESCRIPTION_MAX) {
    errors.description = `Popis může mít nejvýše ${GALLERY_DESCRIPTION_MAX} znaků.`
  }
  if (input.eventDate && !isCalendarDate(input.eventDate)) {
    errors.eventDate = 'Zadejte platné datum.'
  }
  if (input.teamId && !isUuid(input.teamId)) errors.teamId = 'Vyberte tým ze seznamu.'

  const ids = new Set<string>()
  if (input.photos.length > PHOTOS_MAX) {
    errors.photos = `Galerie může mít nejvýše ${PHOTOS_MAX} fotek.`
  } else {
    for (const photo of input.photos) {
      if (!isUuid(photo.id) || ids.has(photo.id.toLowerCase()) || !isHttpsUrl(photo.url)) {
        errors.photos = 'Některá fotka má neplatnou adresu. Odeberte ji a nahrajte znovu.'
        break
      }
      if ((normaliseCaption(photo.caption)?.length ?? 0) > CAPTION_MAX) {
        errors.photos = `Popisek fotky může mít nejvýše ${CAPTION_MAX} znaků.`
        break
      }
      ids.add(photo.id.toLowerCase())
    }
  }

  if (input.coverImage !== null && !input.photos.some((photo) => photo.url === input.coverImage)) {
    errors.coverImage = 'Titulní fotka musí být jedna z fotek galerie.'
  }

  if (!isUuid(input.id)) errors.title ??= 'Galerie má neplatné id. Obnovte stránku.'
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    row: {
      title,
      slug,
      description: description || null,
      event_date: input.eventDate || null,
      team_id: input.teamId || null,
      cover_image: input.coverImage,
      published: input.published,
    },
    photos: input.photos.map((photo, index) => ({
      id: photo.id.toLowerCase(),
      image_url: photo.url,
      caption: normaliseCaption(photo.caption),
      sort_order: index,
    })),
  }
}

/**
 * `published_at` after a save, as in the previous admin: set when the gallery goes public,
 * kept while it stays public, cleared when it is hidden.
 */
export function publishedAtFor(
  published: boolean,
  previous: { published: boolean; publishedAt: string | null } | null,
  now: Date,
): string | null {
  if (!published) return null
  if (previous?.published && previous.publishedAt) return previous.publishedAt
  return now.toISOString()
}

/** A stored photo of the gallery, before the save. */
export type StoredPhoto = {
  id: string
  image_url: string
  caption: string | null
  sort_order: number
}

export type PhotoChanges = {
  /** New rows (ids the gallery does not have yet). */
  insert: PhotoRow[]
  /** Existing rows whose position or caption changed; the stored URL is kept. */
  update: PhotoRow[]
  /** Ids of stored rows the form no longer has. */
  remove: string[]
}

/**
 * What a save has to write so that the stored photos match `next`. Only changed rows are
 * written: adding photos to a gallery of 200 inserts the new ones and touches nothing else.
 */
export function diffPhotos(previous: StoredPhoto[], next: PhotoRow[]): PhotoChanges {
  const stored = new Map(previous.map((photo) => [photo.id.toLowerCase(), photo]))
  const keep = new Set<string>()
  const insert: PhotoRow[] = []
  const update: PhotoRow[] = []

  for (const photo of next) {
    const before = stored.get(photo.id)
    keep.add(photo.id)
    if (!before) {
      insert.push(photo)
    } else if (before.sort_order !== photo.sort_order || before.caption !== photo.caption) {
      update.push({ ...photo, image_url: before.image_url })
    }
  }

  const remove = previous.map((photo) => photo.id).filter((id) => !keep.has(id.toLowerCase()))
  return { insert, update, remove }
}

/** `items` with the item at `from` moved to index `to` (both clamped to the list). */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const last = items.length - 1
  if (from < 0 || from > last) return [...items]
  const target = Math.min(Math.max(to, 0), last)
  if (target === from) return [...items]
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(target, 0, item)
  return next
}

/** `items` with the item `id` moved `by` places (negative: earlier). */
export function moveById<T extends { id: string }>(
  items: readonly T[],
  id: string,
  by: number,
): T[] {
  const from = items.findIndex((item) => item.id === id)
  return from === -1 ? [...items] : moveItem(items, from, from + by)
}

/** The photo the public site shows as the cover: the chosen one, else the first. */
export function effectiveCover(input: Pick<GalleryInput, 'coverImage' | 'photos'>): string | null {
  return input.coverImage ?? input.photos[0]?.url ?? null
}

export const PHOTO_TYPE_PROBLEM = 'Nahrát jde jen fotka JPG, PNG, WebP nebo AVIF.'

/**
 * A picked or dropped file worth trying: any image, and HEIC even without a type (Safari can
 * open it and the upload converts it). Anything else is refused at once.
 */
export function isPhotoCandidate(file: { type: string; name: string }): boolean {
  return file.type.startsWith('image/') || isHeicFile(file)
}

/** Czech reason why `media-upload-url` would refuse this photo, or null when it is fine. */
export function photoUploadProblem(file: {
  type: string
  size: number
  name?: string
}): string | null {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return isHeicFile(file) ? HEIC_PROBLEM : PHOTO_TYPE_PROBLEM
  }
  if (file.size <= 0) return 'Soubor je prázdný.'
  if (file.size > IMAGE_MAX_BYTES) return 'Fotka může mít nejvýše 12 MB.'
  return null
}

/** Files in the order a camera numbered them: "IMG_2.jpg" before "IMG_10.jpg". */
export function byFileName<T extends { name: string }>(files: readonly T[]): T[] {
  return [...files].sort((a, b) =>
    a.name.localeCompare(b.name, 'cs', { numeric: true, sensitivity: 'base' }),
  )
}
