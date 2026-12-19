import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import { type NewsCategory, groupNewsCategories } from '@/config/news'
import { NEWS_PAGE_SIZE } from '@/lib/news-view'
import type { SitemapPost } from '@/lib/sitemap-entries'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/supabase/types'

/**
 * Published posts (`news.published = true`; RLS also hides drafts from the publishable key).
 * Queries are cached for five minutes, like the pages that show them.
 */
const REVALIDATE_SECONDS = 300
/** Admin saves expire this tag (`updateTag`), so edits show up at once. */
export const NEWS_CACHE_TAG = 'news'
const CACHE_TAGS = [NEWS_CACHE_TAG]

const TEASER_COLUMNS = 'id, slug, title, excerpt, category, cover_image, published_at'
const ARTICLE_SELECT =
  `${TEASER_COLUMNS}, content, updated_at, match_id, teams(slug, name, active), news_media(id, media_type, media_url)` as const

/** Newest first; the id keeps pages stable when two posts share a publication time. */
const NEWEST = [
  ['published_at', { ascending: false, nullsFirst: false }],
  ['id', { ascending: true }],
] as const

export type HeroArticle = {
  id: string
  slug: string
  title: string
  category: string | null
  /** Public R2 URL (`news/<post id>/<file>`), or null for the fallback photo. */
  coverImage: string | null
}

export type NewsTeaser = HeroArticle & {
  /** Real publication instant (`news.published_at` is a true timestamptz). Null if unset. */
  publishedAt: string | null
  excerpt: string | null
}

type TeaserRow = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  category: string | null
  cover_image: string | null
  published_at: string | null
}

function toTeaser(row: TeaserRow): NewsTeaser {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    coverImage: row.cover_image || null,
    publishedAt: row.published_at,
    excerpt: row.excerpt?.trim() || null,
  }
}

/**
 * The post the home page news scene opens with: the newest featured post, else the newest
 * published one. Null when nothing is published.
 */
export const getHeroArticle = cache(async (): Promise<NewsTeaser | null> => {
  const { data, error } = await createClient()
    .from('news')
    .select(TEASER_COLUMNS)
    .eq('published', true)
    .order('featured', { ascending: false, nullsFirst: false })
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Loading the hero article failed: ${error.message}`)
  return data ? toTeaser(data) : null
})

/**
 * Newest published posts, newest first, without `excludeId` (the post the news scene opens with).
 * The home page is regenerated every 300 s, which is how fresh this list is.
 */
export const getLatestNews = cache(
  async (limit: number, excludeId?: string): Promise<NewsTeaser[]> => {
    let query = createClient().from('news').select(TEASER_COLUMNS).eq('published', true)
    if (excludeId) query = query.neq('id', excludeId)

    const { data, error } = await query
      .order(...NEWEST[0])
      .order(...NEWEST[1])
      .limit(limit)

    if (error) throw new Error(`Loading the latest news failed: ${error.message}`)
    return data.map(toTeaser)
  },
)

/** Category filter of /aktuality: the categories of published posts, newest spelling first. */
const loadCategories = unstable_cache(
  async (): Promise<NewsCategory[]> => {
    const { data, error } = await createClient()
      .from('news')
      .select('category')
      .eq('published', true)
      .order(...NEWEST[0])

    if (error) throw new Error(`Loading news categories failed: ${error.message}`)
    return groupNewsCategories(data.map((row) => row.category))
  },
  ['news-categories'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

/** PostgREST's answer to a page past the last one. */
const RANGE_NOT_SATISFIABLE = 'PGRST103'

const loadNewsPage = unstable_cache(
  async (page: number, categoryValues: string[] | null) => {
    let query = createClient()
      .from('news')
      .select(TEASER_COLUMNS, { count: 'exact' })
      .eq('published', true)
    if (categoryValues) query = query.in('category', categoryValues)

    const from = (page - 1) * NEWS_PAGE_SIZE
    const { data, count, error } = await query
      .order(...NEWEST[0])
      .order(...NEWEST[1])
      .range(from, from + NEWS_PAGE_SIZE - 1)

    if (error?.code === RANGE_NOT_SATISFIABLE) return { rows: [], total: count ?? 0 }
    if (error) throw new Error(`Loading news page ${page} failed: ${error.message}`)
    return { rows: data, total: count ?? data.length }
  },
  ['news-page'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

export type NewsList = {
  posts: NewsTeaser[]
  page: number
  /** 0 when nothing matches. */
  pageCount: number
  /** Filter options, by label. */
  categories: NewsCategory[]
  /** The category in `?kategorie=`, or null for all posts and for unknown categories. */
  activeCategory: NewsCategory | null
}

type NewsListOptions = {
  /** Page from 1. */
  page: number
  /** `?kategorie=` value (see `newsCategorySlug`). An unknown category matches nothing. */
  category?: string
}

/** One page of published posts, newest first, optionally of one category. */
export async function getNewsList({ page, category }: NewsListOptions): Promise<NewsList> {
  const categories = await loadCategories()
  const activeCategory = category
    ? (categories.find((option) => option.slug === category) ?? null)
    : null
  if (category && !activeCategory) {
    return { posts: [], page, pageCount: 0, categories, activeCategory }
  }

  const { rows, total } = await loadNewsPage(page, activeCategory?.values ?? null)
  return {
    posts: rows.map(toTeaser),
    page,
    pageCount: Math.ceil(total / NEWS_PAGE_SIZE),
    categories,
    activeCategory,
  }
}

export type NewsMediaItem = { id: string; url: string }

export type NewsArticle = NewsTeaser & {
  /** Plain text: paragraphs split by blank lines (see `contentParagraphs`). */
  content: string | null
  updatedAt: string
  matchId: string | null
  /** The post's team, only while it is active: inactive teams have no page. */
  team: { slug: string; name: string } | null
  /** `news_media` in the admin's order. */
  images: NewsMediaItem[]
  videos: NewsMediaItem[]
}

type NewsClient = SupabaseClient<Database>

/**
 * A post with its media, by slug or id. Public pages pass the publishable-key client and
 * `publishedOnly`; the admin's draft preview passes the editor's client without it (RLS shows
 * drafts to editors only).
 */
export async function queryArticle(
  client: NewsClient,
  by: { slug: string } | { id: string },
  { publishedOnly }: { publishedOnly: boolean },
): Promise<NewsArticle | null> {
  let query = client.from('news').select(ARTICLE_SELECT)
  query = 'slug' in by ? query.eq('slug', by.slug) : query.eq('id', by.id)
  if (publishedOnly) query = query.eq('published', true)

  const { data, error } = await query
    .order('sort_order', { referencedTable: 'news_media', ascending: true })
    .order('created_at', { referencedTable: 'news_media', ascending: true })
    .limit(1)
    .maybeSingle()

  const label = 'slug' in by ? `"${by.slug}"` : by.id
  if (error) throw new Error(`Loading article ${label} failed: ${error.message}`)
  if (!data) return null

  const media = (type: 'image' | 'video') =>
    data.news_media
      .filter((item) => item.media_type === type)
      .map((item) => ({ id: item.id, url: item.media_url }))

  return {
    ...toTeaser(data),
    content: data.content,
    updatedAt: data.updated_at,
    matchId: data.match_id,
    team: data.teams?.active ? { slug: data.teams.slug, name: data.teams.name } : null,
    images: media('image'),
    videos: media('video'),
  }
}

const loadArticle = unstable_cache(
  async (slug: string): Promise<NewsArticle | null> =>
    queryArticle(createClient(), { slug }, { publishedOnly: true }),
  ['news-article'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

/** Published post by `news.slug` with its media, or null. Drafts never resolve. */
export const getNewsBySlug = cache(async (slug: string) => loadArticle(slug))

const loadRelated = unstable_cache(
  async (id: string, limit: number): Promise<NewsTeaser[]> => {
    const client = createClient()
    const [{ data: post, error: postError }, categories] = await Promise.all([
      client.from('news').select('category').eq('id', id).maybeSingle(),
      loadCategories(),
    ])
    if (postError)
      throw new Error(`Loading the category of post ${id} failed: ${postError.message}`)

    const sameCategory = post?.category
      ? categories.find((option) => option.values.includes(post.category ?? ''))
      : undefined
    const others = () =>
      client.from('news').select(TEASER_COLUMNS).eq('published', true).neq('id', id)

    const [same, latest] = await Promise.all([
      sameCategory
        ? others()
            .in('category', sameCategory.values)
            .order(...NEWEST[0])
            .order(...NEWEST[1])
            .limit(limit)
        : null,
      others()
        .order(...NEWEST[0])
        .order(...NEWEST[1])
        .limit(limit),
    ])
    for (const result of [same, latest]) {
      if (result?.error) throw new Error(`Loading related news failed: ${result.error.message}`)
    }

    const rows = [...(same?.data ?? []), ...(latest.data ?? [])]
    const unique = rows.filter((row, index) => rows.findIndex((r) => r.id === row.id) === index)
    return unique.slice(0, limit).map(toTeaser)
  },
  ['news-related'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

/**
 * Up to `limit` other published posts for „Další aktuality": the newest of the same category
 * first, then the newest of the rest.
 */
export async function getRelatedNews(id: string, limit: number): Promise<NewsTeaser[]> {
  return loadRelated(id, limit)
}

/** Published posts for /sitemap.xml: only the slug, the flag and the two dates. */
export async function getSitemapPosts(): Promise<SitemapPost[]> {
  const { data, error } = await createClient()
    .from('news')
    .select('slug, published, published_at, updated_at')
    .eq('published', true)
  if (error) throw new Error(`Loading posts for the sitemap failed: ${error.message}`)
  return data.map((row) => ({
    slug: row.slug,
    published: row.published === true,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  }))
}

/** Slugs of all published posts, for prerendering the article pages. */
export async function getPublishedSlugs(): Promise<string[]> {
  const { data, error } = await createClient().from('news').select('slug').eq('published', true)
  if (error) throw new Error(`Loading published slugs failed: ${error.message}`)
  return data.map((row) => row.slug)
}
