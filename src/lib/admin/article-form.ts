/**
 * The article editor's rules, shared by the form (instant feedback) and the server actions
 * (the authority). Pure: no I/O, unit tested.
 *
 * `news.content` stays plain text (CLAUDE.md): the textarea's value is stored as typed, with
 * line endings normalised. A blank line starts a new paragraph on the public page.
 */

import { isNewsCategory } from '@/config/news'
import {
  ownedObjectKey as ownedMediaKey,
  unreferencedObjectKeys as unreferencedMediaKeys,
} from '@/lib/admin/media-keys'
import { videoSource } from '@/lib/news-view'

export const TITLE_MAX = 200
export const SLUG_MAX = 80
export const EXCERPT_MAX = 200
export const CONTENT_MAX = 100_000
export const MEDIA_MAX = 60

/** Lowercase ASCII words joined by single dashes: "derby-v-lichnove-2-1". */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: string): boolean {
  return UUID.test(value)
}

/**
 * URL slug from a title: Czech diacritics removed ("Žďár" gives "zdar"), lowercase, every run
 * of other characters one dash. Longer slugs are cut at the last dash before `maxLength`.
 */
export function slugify(text: string, maxLength = SLUG_MAX): string {
  const slug = text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (slug.length <= maxLength) return slug

  const cut = slug.slice(0, maxLength)
  const lastDash = cut.lastIndexOf('-')
  return (lastDash >= maxLength / 2 ? cut.slice(0, lastDash) : cut).replace(/-+$/, '')
}

export type MediaType = 'image' | 'video'

/** One `news_media` row as the form holds it. New rows get their uuid in the browser. */
export type ArticleMedia = { id: string; type: MediaType; url: string }

/** Everything the editor sends on save. Empty strings mean "none" for the optional selects. */
export type ArticleInput = {
  id: string
  title: string
  slug: string
  category: string
  teamId: string
  matchId: string
  excerpt: string
  content: string
  coverImage: string | null
  featured: boolean
  published: boolean
  /** ISO timestamp, or null when not set yet. */
  publishedAt: string | null
  media: ArticleMedia[]
}

export type ArticleField =
  | 'title'
  | 'slug'
  | 'category'
  | 'teamId'
  | 'matchId'
  | 'excerpt'
  | 'content'
  | 'coverImage'
  | 'publishedAt'
  | 'media'

export type FieldErrors = Partial<Record<ArticleField, string>>

/** Columns of `news` the editor writes. */
export type ArticleRow = {
  title: string
  slug: string
  category: string
  team_id: string | null
  match_id: string | null
  excerpt: string | null
  content: string | null
  cover_image: string | null
  featured: boolean
  published: boolean
  published_at: string | null
}

const isString = (value: unknown): value is string => typeof value === 'string'

/**
 * The editor's payload from an untrusted source (a server action argument), or null when its
 * shape is wrong. Values are checked by `validateArticle`.
 */
export function parseArticleInput(raw: unknown): ArticleInput | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Record<string, unknown>
  const strings = ['id', 'title', 'slug', 'category', 'teamId', 'matchId', 'excerpt', 'content']
  if (!strings.every((key) => isString(value[key]))) return null
  if (value.coverImage !== null && !isString(value.coverImage)) return null
  if (value.publishedAt !== null && !isString(value.publishedAt)) return null
  if (typeof value.featured !== 'boolean' || typeof value.published !== 'boolean') return null
  if (!Array.isArray(value.media)) return null

  const media: ArticleMedia[] = []
  for (const item of value.media as unknown[]) {
    if (!item || typeof item !== 'object') return null
    const { id, type, url } = item as Record<string, unknown>
    if (!isString(id) || !isString(url) || (type !== 'image' && type !== 'video')) return null
    media.push({ id, type, url })
  }

  return {
    id: value.id as string,
    title: value.title as string,
    slug: value.slug as string,
    category: value.category as string,
    teamId: value.teamId as string,
    matchId: value.matchId as string,
    excerpt: value.excerpt as string,
    content: value.content as string,
    coverImage: value.coverImage as string | null,
    featured: value.featured,
    published: value.published,
    publishedAt: value.publishedAt as string | null,
    media,
  }
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

/** YouTube, Vimeo, or an https MP4 or WebM file: what the public article can play. */
export function isSupportedVideoUrl(url: string): boolean {
  const source = videoSource(url.trim())
  return source?.kind === 'embed' || source?.kind === 'file'
}

export const VIDEO_URL_HINT = 'Vložte odkaz na YouTube, Vimeo nebo na soubor MP4 či WebM (https).'

/** Plain text with \n line endings and no surrounding blank space. */
export function normaliseContent(content: string): string {
  return content.replace(/\r\n?/g, '\n').trim()
}

export type Validation = { ok: true; row: ArticleRow } | { ok: false; errors: FieldErrors }

/**
 * The public queries show every published post at once, whatever its date, so a future
 * publication time would not schedule anything: the post would go out now and stay on top.
 * A few minutes ahead are allowed for clock drift between the browser and the server.
 */
export const PUBLISH_AHEAD_TOLERANCE_MS = 5 * 60_000

export const FUTURE_PUBLISH_PROBLEM =
  'Plánované zveřejnění web zatím neumí. Nechte dnešní datum, nebo článek uložte jako koncept.'

/**
 * Checks the editor's values and maps them to `news` columns. A published post without a
 * publication time gets `now`; a published post dated in the future is refused (a draft may
 * keep any date until it is published).
 */
export function validateArticle(input: ArticleInput, now: Date): Validation {
  const errors: FieldErrors = {}
  const title = input.title.trim()
  const slug = input.slug.trim()
  const excerpt = input.excerpt.trim()
  const content = normaliseContent(input.content)

  if (!title) errors.title = 'Vyplňte název.'
  else if (title.length > TITLE_MAX) errors.title = `Název může mít nejvýše ${TITLE_MAX} znaků.`

  if (!slug) errors.slug = 'Vyplňte adresu článku.'
  else if (slug.length > SLUG_MAX) errors.slug = `Adresa může mít nejvýše ${SLUG_MAX} znaků.`
  else if (!SLUG_PATTERN.test(slug)) {
    errors.slug = 'Adresa smí obsahovat jen malá písmena bez diakritiky, číslice a pomlčky.'
  }

  if (!input.category) errors.category = 'Vyberte kategorii.'
  else if (!isNewsCategory(input.category)) errors.category = 'Vyberte kategorii ze seznamu.'

  if (input.teamId && !isUuid(input.teamId)) errors.teamId = 'Vyberte tým ze seznamu.'
  if (input.matchId && !isUuid(input.matchId)) errors.matchId = 'Vyberte zápas ze seznamu.'

  if (excerpt.length > EXCERPT_MAX) errors.excerpt = `Perex může mít nejvýše ${EXCERPT_MAX} znaků.`
  if (content.length > CONTENT_MAX) errors.content = 'Text je příliš dlouhý.'

  if (input.coverImage !== null && !isHttpsUrl(input.coverImage)) {
    errors.coverImage = 'Titulní fotka má neplatnou adresu. Nahrajte ji znovu.'
  }

  let publishedAt = input.publishedAt
  if (publishedAt !== null && Number.isNaN(Date.parse(publishedAt))) {
    errors.publishedAt = 'Zadejte platné datum a čas publikace.'
  } else if (input.published && publishedAt === null) {
    publishedAt = now.toISOString()
  } else if (
    input.published &&
    publishedAt !== null &&
    Date.parse(publishedAt) > now.getTime() + PUBLISH_AHEAD_TOLERANCE_MS
  ) {
    errors.publishedAt = FUTURE_PUBLISH_PROBLEM
  }

  const ids = new Set<string>()
  if (input.media.length > MEDIA_MAX) {
    errors.media = `Článek může mít nejvýše ${MEDIA_MAX} fotek a videí.`
  } else {
    for (const item of input.media) {
      if (!isUuid(item.id) || ids.has(item.id) || !isHttpsUrl(item.url)) {
        errors.media = 'Některá fotka nebo video má neplatnou adresu. Odeberte je a přidejte znovu.'
        break
      }
      if (item.type === 'video' && !isSupportedVideoUrl(item.url)) {
        errors.media = VIDEO_URL_HINT
        break
      }
      ids.add(item.id)
    }
  }

  if (!isUuid(input.id)) errors.title ??= 'Článek má neplatné id. Obnovte stránku.'
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    row: {
      title,
      slug,
      category: input.category,
      team_id: input.teamId || null,
      match_id: input.matchId || null,
      excerpt: excerpt || null,
      content: content || null,
      cover_image: input.coverImage,
      featured: input.featured,
      published: input.published,
      published_at: publishedAt,
    },
  }
}

/**
 * R2 object key of a file this article uploaded (`news/<article id>/…`), or null for anything
 * else: other articles' files, other hosts, video links. Only such keys are ever deleted.
 */
export function ownedObjectKey(url: string | null, articleId: string): string | null {
  return ownedMediaKey(url, 'news', articleId)
}

/**
 * Files to delete from R2 after a save: what the article owned before (`previous`) or uploaded
 * in this session (`discarded`) and no longer references (`kept`).
 */
export function unreferencedObjectKeys(
  articleId: string,
  previous: (string | null)[],
  kept: (string | null)[],
): string[] {
  return unreferencedMediaKeys('news', articleId, previous, kept)
}

/** Upload limits of the `media-upload-url` Edge Function. */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const
export const VIDEO_TYPES = ['video/mp4', 'video/webm'] as const
export const IMAGE_MAX_BYTES = 12 * 1024 * 1024
export const VIDEO_MAX_BYTES = 100 * 1024 * 1024

export type UploadKind = 'cover' | 'media'

/** Where an iPhone switches its camera from HEIC to JPG (Czech iOS labels). */
export const IPHONE_PHOTO_HINT =
  'Fotky z iPhonu: nahrajte je přímo z telefonu, nebo v iPhonu nastavte Fotoaparát › Formáty › Nejkompatibilnější.'

/** What to do with a video the article cannot take. */
export const VIDEO_UPLOAD_HINT =
  'Delší video nebo video z iPhonu (.MOV) nahrajte na YouTube a vložte odkaz.'

export const HEIC_PROBLEM = `Fotka je ve formátu HEIC z iPhonu a tento prohlížeč ji neumí otevřít. ${IPHONE_PHOTO_HINT}`

export const MOV_PROBLEM =
  'Video MOV z iPhonu web neumí přehrát. Nahrajte ho na YouTube a vložte odkaz do pole Odkaz na video.'

/**
 * HEIC or HEIF, the iPhone camera format. Only Safari can open it; other browsers often give
 * such a file no type at all, so the name counts too.
 */
export function isHeicFile(file: { type: string; name?: string }): boolean {
  if (/^image\/hei[cf](?:-sequence)?$/i.test(file.type)) return true
  return /\.hei[cf]$/i.test(file.name ?? '')
}

/** Czech reason why the Edge Function would refuse this file, or null when it is fine. */
export function uploadProblem(
  file: { type: string; size: number; name?: string },
  kind: UploadKind,
): string | null {
  const isImage = (IMAGE_TYPES as readonly string[]).includes(file.type)
  const isVideo = (VIDEO_TYPES as readonly string[]).includes(file.type)
  if (!isImage && isHeicFile(file)) return HEIC_PROBLEM
  if (kind === 'cover' && !isImage) return 'Titulní fotka musí být JPG, PNG, WebP nebo AVIF.'
  if (file.type === 'video/quicktime' || /\.mov$/i.test(file.name ?? '')) return MOV_PROBLEM
  if (!isImage && !isVideo) return 'Nahrát jde fotka (JPG, PNG, WebP, AVIF) nebo video MP4 či WebM.'
  if (file.size <= 0) return 'Soubor je prázdný.'
  if (isImage && file.size > IMAGE_MAX_BYTES) return 'Fotka může mít nejvýše 12 MB.'
  if (isVideo && file.size > VIDEO_MAX_BYTES) {
    return 'Video může mít nejvýše 100 MB. Delší video nahrajte na YouTube a vložte odkaz.'
  }
  return null
}
