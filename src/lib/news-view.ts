/**
 * Pure helpers for the news pages: query parameters, the post body and article media.
 *
 * `news.content` is plain text. The admin edits it in a textarea and the previous site showed
 * it with `white-space: pre-wrap`: a blank line starts a new paragraph, a single line break
 * stays a line break. There is no HTML or Markdown to interpret, so the body is rendered as
 * React text (escaped) and only bare http(s) URLs become links.
 */

import { R2_PUBLIC_ORIGIN } from '@/config/media'

/** Posts per page of /aktuality. */
export const NEWS_PAGE_SIZE = 12

/** Path of a post. */
export function articleHref(post: { slug: string }): string {
  return `/aktuality/${encodeURIComponent(post.slug)}`
}

/** A page link of the pagination, or a gap („…") between page numbers. */
export type PageItem = number | 'gap'

/**
 * Page numbers of the pagination: every page up to seven, otherwise the first, the last and the
 * current one with its neighbours, a gap where pages are left out. A gap never hides a single
 * page: that page is shown instead.
 */
export function pageWindow(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)

  let from = Math.max(2, Math.min(page - 1, pageCount - 4))
  let to = Math.min(pageCount - 1, Math.max(page + 1, 5))
  if (from === 3) from = 2
  if (to === pageCount - 2) to = pageCount - 1

  const items: PageItem[] = [1]
  if (from > 2) items.push('gap')
  for (let number = from; number <= to; number++) items.push(number)
  if (to < pageCount - 1) items.push('gap')
  items.push(pageCount)
  return items
}

/** First value of a search parameter. */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/** `?strana=` as a page number from 1. Anything that is not a positive integer is page 1. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = firstParam(value)?.trim()
  if (!raw || !/^\d{1,6}$/.test(raw)) return 1
  return Math.max(1, Number(raw))
}

export type ContentSegment = { kind: 'text'; text: string } | { kind: 'link'; href: string }

/** One paragraph of the body: its lines, each a run of text and links. */
export type ContentParagraph = ContentSegment[][]

const URL_PATTERN = /https?:\/\/[^\s<>"„“”]+/gi
const TRAILING_PUNCTUATION = /[.,;:!?…'’»\])]$/

function count(text: string, char: string): number {
  return text.split(char).length - 1
}

/**
 * A URL as it ends in a sentence: "(viz https://x.cz/a)." gives "https://x.cz/a". A closing
 * parenthesis that pairs with an opening one in the URL stays ("…/wiki/Lichnov_(okres)").
 */
function trimUrl(raw: string): string {
  let url = raw
  while (TRAILING_PUNCTUATION.test(url)) {
    if (url.endsWith(')') && count(url, '(') >= count(url, ')')) break
    url = url.slice(0, -1)
  }
  return url
}

function isHttpUrl(value: string): boolean {
  try {
    const { protocol, hostname } = new URL(value)
    return (protocol === 'https:' || protocol === 'http:') && hostname.includes('.')
  } catch {
    return false
  }
}

/** Text and bare http(s) URLs of one line. */
export function linkify(line: string): ContentSegment[] {
  const segments: ContentSegment[] = []
  let text = ''
  let last = 0
  for (const match of line.matchAll(URL_PATTERN)) {
    const url = trimUrl(match[0])
    if (!isHttpUrl(url)) continue
    text += line.slice(last, match.index)
    if (text) segments.push({ kind: 'text', text })
    segments.push({ kind: 'link', href: url })
    text = ''
    last = match.index + url.length
  }
  text += line.slice(last)
  if (text) segments.push({ kind: 'text', text })
  return segments
}

/** `news.content` as paragraphs (split at blank lines) of lines (split at line breaks). */
export function contentParagraphs(content: string | null): ContentParagraph[] {
  if (!content) return []
  return content
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => paragraph.split('\n').map((line) => linkify(line.trimEnd())))
}

/**
 * Video of a post (`news_media.media_type = 'video'`). The admin accepts YouTube and Vimeo
 * links and MP4 or WebM files (uploads to R2 or links).
 */
export type VideoSource =
  | {
      kind: 'embed'
      provider: 'YouTube' | 'Vimeo'
      /** Player URL, loaded only after the visitor clicks. */
      embedUrl: string
      /** The video on the provider's site. */
      pageUrl: string
    }
  | { kind: 'file'; src: string }
  | { kind: 'link'; href: string }

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
])
const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'])
const YOUTUBE_ID = /^[\w-]{11}$/

/** "90", "90s", "1m30s" or "1h2m3s" as seconds; null otherwise. */
function parseSeconds(value: string | null): number | null {
  if (!value) return null
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(value)
  if (!match) return null
  const [, hours = '0', minutes = '0', seconds = '0'] = match
  const total = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)
  return total > 0 ? total : null
}

function youtubeId(url: URL): string | null {
  if (url.hostname === 'youtu.be') return url.pathname.split('/')[1] ?? null
  if (url.pathname === '/watch') return url.searchParams.get('v')
  const [, section, id] = url.pathname.split('/')
  return section && ['shorts', 'embed', 'live'].includes(section) ? (id ?? null) : null
}

/** How to show the video at `mediaUrl`. Null for URLs that are not https. */
export function videoSource(mediaUrl: string): VideoSource | null {
  let url: URL
  try {
    url = new URL(mediaUrl)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  const host = url.hostname.toLowerCase()

  if (host === 'youtu.be' || YOUTUBE_HOSTS.has(host)) {
    const id = youtubeId(url)
    if (id && YOUTUBE_ID.test(id)) {
      const start = parseSeconds(url.searchParams.get('t') ?? url.searchParams.get('start'))
      const embed = new URL(`https://www.youtube-nocookie.com/embed/${id}`)
      embed.searchParams.set('autoplay', '1')
      if (start) embed.searchParams.set('start', String(start))
      return {
        kind: 'embed',
        provider: 'YouTube',
        embedUrl: embed.toString(),
        pageUrl: `https://www.youtube.com/watch?v=${id}`,
      }
    }
  }

  if (VIMEO_HOSTS.has(host)) {
    const parts = url.pathname.split('/').filter(Boolean)
    const [id, hash] = host === 'player.vimeo.com' && parts[0] === 'video' ? parts.slice(1) : parts
    if (id && /^\d+$/.test(id)) {
      const embed = new URL(`https://player.vimeo.com/video/${id}`)
      embed.searchParams.set('autoplay', '1')
      embed.searchParams.set('dnt', '1')
      const unlistedHash = url.searchParams.get('h') ?? hash
      if (unlistedHash && /^[\da-f]+$/i.test(unlistedHash))
        embed.searchParams.set('h', unlistedHash)
      return {
        kind: 'embed',
        provider: 'Vimeo',
        embedUrl: embed.toString(),
        pageUrl: `https://vimeo.com/${id}`,
      }
    }
  }

  if (/\.(mp4|webm)$/i.test(url.pathname)) return { kind: 'file', src: url.toString() }
  return { kind: 'link', href: url.toString() }
}

/**
 * Article images uploaded in the admin live in the public R2 bucket under `news/`, which is in
 * `images.remotePatterns` (next.config.ts). Anything else is shown without the optimizer.
 */
const CLUB_NEWS_MEDIA = `${R2_PUBLIC_ORIGIN}/news/`

export function isClubNewsMedia(url: string): boolean {
  return url.startsWith(CLUB_NEWS_MEDIA)
}

/** Facebook's share dialog for `url`. */
export function facebookShareUrl(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
}
