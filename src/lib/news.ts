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
