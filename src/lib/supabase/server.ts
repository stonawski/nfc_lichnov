import 'server-only'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'

import { getSupabaseEnv } from './env'
import type { Database } from './types'

/**
 * Supabase client for server components and route handlers that read public data.
 * Uses the publishable key without cookies, so it never carries a user session and
 * the result is safe to cache (ISR) and share between visitors.
 */
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv()

  return createSupabaseClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
