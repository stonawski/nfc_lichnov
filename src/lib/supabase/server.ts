import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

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

/**
 * Supabase client with the visitor's session from the auth cookies (@supabase/ssr), for the
 * admin only: its pages, server actions and route handlers. Queries run as the signed-in user,
 * so RLS decides what they may read and write. Never use it for public pages: reading cookies
 * makes a route dynamic, and the result must not be cached or shared.
 *
 * Server components cannot write cookies, so a refreshed token is dropped there; the proxy
 * (src/proxy.ts) refreshes the session on every /admin request before rendering starts.
 * Server actions and route handlers can write cookies, so sign-in and sign-out work here.
 */
export async function createAuthClient() {
  const { url, publishableKey } = getSupabaseEnv()
  const cookieStore = await cookies()

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // Called from a server component, which cannot set cookies. The proxy keeps the
          // session fresh, so nothing is lost.
        }
      },
    },
  })
}
