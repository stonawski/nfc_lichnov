import 'server-only'

import { cache } from 'react'

import { createClient } from '@/lib/supabase/server'

/** Published article by `news.slug`, or null. Drafts never resolve. */
export const getPublishedArticle = cache(async (slug: string) => {
  const { data, error } = await createClient()
    .from('news')
    .select('slug, title, excerpt')
    .eq('slug', slug)
    .eq('published', true)
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Loading article "${slug}" failed: ${error.message}`)
  return data
})

export type HeroArticle = {
  id: string
  slug: string
  title: string
  category: string | null
  /** Public R2 URL (`news/<post id>/<file>`), or null for the fallback photo. */
  coverImage: string | null
}

/**
 * Post for the home page hero: the newest featured post, else the newest published one. Null
 * when nothing is published.
 */
export const getHeroArticle = cache(async (): Promise<HeroArticle | null> => {
  const { data, error } = await createClient()
    .from('news')
    .select('id, slug, title, category, cover_image')
    .eq('published', true)
    .order('featured', { ascending: false, nullsFirst: false })
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Loading the hero article failed: ${error.message}`)
  if (!data) return null
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    category: data.category,
    coverImage: data.cover_image || null,
  }
})

export type NewsTeaser = HeroArticle & {
  /** Real publication instant (`news.published_at` is a true timestamptz). Null if unset. */
  publishedAt: string | null
}

/**
 * Newest published posts, newest first, without `excludeId` (the post in the home page hero).
 * The home page is regenerated every 300 s, which is how fresh this list is.
 */
export const getLatestNews = cache(
  async (limit: number, excludeId?: string): Promise<NewsTeaser[]> => {
    let query = createClient()
      .from('news')
      .select('id, slug, title, category, cover_image, published_at')
      .eq('published', true)
    if (excludeId) query = query.neq('id', excludeId)

    const { data, error } = await query
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(limit)

    if (error) throw new Error(`Loading the latest news failed: ${error.message}`)
    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      coverImage: row.cover_image || null,
      publishedAt: row.published_at,
    }))
  },
)
