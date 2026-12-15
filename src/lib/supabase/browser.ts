import { createBrowserClient } from '@supabase/ssr'

import { getSupabaseEnv } from './env'
import type { Database } from './types'

/** Supabase client for client components. `createBrowserClient` reuses one instance per tab. */
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv()

  return createBrowserClient<Database>(url, publishableKey)
}
