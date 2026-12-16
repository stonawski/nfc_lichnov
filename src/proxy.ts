import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

import { isPublicAdminPath, loginUrl } from '@/lib/admin/paths'
import { getSupabaseEnv } from '@/lib/supabase/env'

/**
 * Runs for /admin and everything below it, nothing else (see `config.matcher`).
 *
 * 1. Refreshes the Supabase session: an expiring access token is renewed here and the new
 *    cookies go to the browser and to the rendering below (server components cannot write
 *    cookies themselves).
 * 2. Sends visitors without a session to the login page, remembering where they were going.
 *    This is only the fast path: pages and server actions check the session and
 *    `can_edit_content()` themselves (src/lib/admin/guard.ts).
 * 3. Marks every admin response as private and not indexable.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const { url, publishableKey } = getSupabaseEnv()

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, cacheHeaders) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options)
        }
        for (const [key, value] of Object.entries(cacheHeaders)) response.headers.set(key, value)
      },
    },
  })

  // Validates the token and refreshes it when needed. Nothing may run between creating the
  // client and this call, or the refreshed session can get lost.
  const { data } = await supabase.auth.getClaims()
  const signedIn = Boolean(data?.claims)

  const { pathname, search } = request.nextUrl
  const isPageRequest = request.method === 'GET' || request.method === 'HEAD'
  // Server actions answer with their own error ("přihlášení vypršelo"), so the form keeps
  // unsaved work instead of getting a redirect it cannot follow.
  const isServerAction = request.headers.has('next-action')

  if (!signedIn && isPageRequest && !isServerAction && !isPublicAdminPath(pathname)) {
    const redirect = NextResponse.redirect(new URL(loginUrl(`${pathname}${search}`), request.url))
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie)
    return privateResponse(redirect)
  }

  return privateResponse(response)
}

function privateResponse(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  response.headers.set('Cache-Control', 'private, no-store, max-age=0')
  return response
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
