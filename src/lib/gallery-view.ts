/**
 * Pure helpers for the gallery pages and the lightbox: paths, the date and photo count line,
 * the `#foto-3` URL hash, navigation and swipe gestures. No data access, unit tested.
 */

import { formatLongDate } from '@/lib/kickoff'
import { type PluralForms, plural } from '@/lib/plural'

/** A photo of a gallery (`gallery_images`). */
export type GalleryPhoto = { id: string; url: string; caption: string | null }

/** Path of a gallery. */
export function galleryHref(gallery: { slug: string }): string {
  return `/galerie/${encodeURIComponent(gallery.slug)}`
}

/**
 * Page and share title of an album: „Fotogalerie: Týmy", so an album named like a page of the
 * site („Týmy", „Areál") is not mistaken for it in search results and shared links.
 */
export function galleryPageTitle(title: string): string {
  return `Fotogalerie: ${title.trim()}`
}

const PHOTOS: PluralForms = ['fotka', 'fotky', 'fotek']

/** "1 fotka", "3 fotky", "12 fotek" */
export function photoCount(count: number): string {
  return plural(count, PHOTOS)
}

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * `galleries.event_date` as "12. října 2026", or null. A plain calendar date ("2026-10-12")
 * is the day itself; a timestamp is shown as its day in Prague.
 */
export function formatEventDate(eventDate: string | null): string | null {
  if (!eventDate) return null
  const day = CALENDAR_DATE.exec(eventDate)
  // Noon UTC is the same calendar day in Prague all year.
  const instant = day
    ? new Date(Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 12))
    : new Date(eventDate)
  return Number.isNaN(instant.getTime()) ? null : formatLongDate(instant)
}

/** "12. října 2026 · 4 fotky", or only the count when the gallery has no event date. */
export function galleryMetaLine(eventDate: string | null, count: number): string {
  const date = formatEventDate(eventDate)
  return date ? `${date} · ${photoCount(count)}` : photoCount(count)
}

/**
 * Gallery photos uploaded in the admin live in the public R2 bucket under `galleries/` (the
 * media-upload-url Edge Function with scope "gallery"; gallery-upload-url writes the same keys),
 * which is in `images.remotePatterns` (next.config.ts).
 * Anything else is shown without the optimizer.
 */
const CLUB_GALLERY_MEDIA = 'https://pub-949c68a2607745a18d42898477705fc3.r2.dev/galleries/'

export function isClubGalleryMedia(url: string): boolean {
  return url.startsWith(CLUB_GALLERY_MEDIA)
}

/** Cover of a gallery tile: `cover_image`, else its first photo, else null (field photo). */
export function galleryCover(coverImage: string | null, firstPhoto: string | null): string | null {
  return coverImage?.trim() || firstPhoto?.trim() || null
}

/** An album card shows up to three photos side by side (DESIGN.md v2, 7, Galerie). */
export const ALBUM_PREVIEW_COUNT = 3

/**
 * Photos of an album card: the cover first (`cover_image`, else the first photo), then the next
 * photos in album order, each once, at most `ALBUM_PREVIEW_COUNT`. The first
 * `ALBUM_PREVIEW_COUNT` photos of the album are always enough.
 */
export function galleryPreviews(
  coverImage: string | null,
  photos: readonly (string | null)[],
): string[] {
  const urls = [coverImage, ...photos].flatMap((url) => (url?.trim() ? [url.trim()] : []))
  return [...new Set(urls)].slice(0, ALBUM_PREVIEW_COUNT)
}

/** URL hash of the photo at `index` (from 0): `#foto-1` is the first photo. */
export function photoHash(index: number): string {
  return `#foto-${index + 1}`
}

const PHOTO_HASH = /^#foto-([1-9]\d{0,4})$/

/** Index (from 0) of the photo a URL hash opens, or null when it names none of `count`. */
export function parsePhotoHash(hash: string, count: number): number | null {
  const match = PHOTO_HASH.exec(hash)
  if (!match) return null
  const index = Number(match[1]) - 1
  return index < count ? index : null
}

/** "3 / 10" */
export function photoCounter(index: number, count: number): string {
  return `${index + 1} / ${count}`
}

/** Index `step` photos from `index`, wrapping around both ends. */
export function stepIndex(index: number, step: number, count: number): number {
  return (((index + step) % count) + count) % count
}

/** A photo mounted in the lightbox: `slot` -1 is left of the screen, 0 on it, 1 right of it. */
export type LightboxSlide = { index: number; slot: -1 | 0 | 1 }

/**
 * Photos the lightbox mounts around `index`: the current one and its neighbours, so they are
 * loaded before they slide in. With two photos the other one waits on `side`, the side it is
 * about to come from.
 */
export function lightboxSlides(index: number, count: number, side: 1 | -1): LightboxSlide[] {
  if (count <= 1) return [{ index, slot: 0 }]
  if (count === 2) {
    return [
      { index, slot: 0 },
      { index: 1 - index, slot: side },
    ]
  }
  return [
    { index: stepIndex(index, -1, count), slot: -1 },
    { index, slot: 0 },
    { index: stepIndex(index, 1, count), slot: 1 },
  ]
}

export type SwipeAction = 'next' | 'previous' | 'close'

/** Distance a finger has to travel for a swipe: 15 % of the width, 40 to 100 px. */
export function swipeThreshold(width: number): number {
  return Math.min(100, Math.max(40, width * 0.15))
}

/**
 * What a finger movement of `dx`, `dy` px (screen axes) does on a stage `width` px wide:
 * left shows the next photo, right the previous one, down closes. Short or diagonal-up moves
 * do nothing.
 */
export function swipeAction(dx: number, dy: number, width: number): SwipeAction | null {
  const threshold = swipeThreshold(width)
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx <= -threshold) return 'next'
    if (dx >= threshold) return 'previous'
    return null
  }
  return dy >= threshold ? 'close' : null
}

/**
 * Up to `limit` galleries for „Další galerie": the others of the same team first, then the
 * rest, each in the order of `galleries` (newest first).
 */
export function pickRelatedGalleries<T extends { id: string; team: { slug: string } | null }>(
  galleries: readonly T[],
  current: { id: string; team: { slug: string } | null },
  limit: number,
): T[] {
  const others = galleries.filter((gallery) => gallery.id !== current.id)
  const teamSlug = current.team?.slug
  const sameTeam = teamSlug ? others.filter((gallery) => gallery.team?.slug === teamSlug) : []
  const rest = others.filter((gallery) => !sameTeam.includes(gallery))
  return [...sameTeam, ...rest].slice(0, limit)
}
