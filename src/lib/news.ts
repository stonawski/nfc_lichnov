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
    .select('slug, title, category, cover_image')
    .eq('published', true)
    .order('featured', { ascending: false, nullsFirst: false })
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Loading the hero article failed: ${error.message}`)
  if (!data) return null
  return {
    slug: data.slug,
    title: data.title,
    category: data.category,
    coverImage: data.cover_image || null,
  }
})
