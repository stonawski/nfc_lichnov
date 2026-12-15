import 'server-only'

import { cache } from 'react'

import { createClient } from '@/lib/supabase/server'

/** Published gallery by `galleries.slug`, or null. */
export const getPublishedGallery = cache(async (slug: string) => {
  const { data, error } = await createClient()
    .from('galleries')
    .select('slug, title, description')
    .eq('slug', slug)
    .eq('published', true)
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Loading gallery "${slug}" failed: ${error.message}`)
  return data
})
