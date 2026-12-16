import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

/** The /admin proxy with the Supabase client replaced: redirects, refreshed cookies, headers. */

const session = vi.hoisted(() => ({
  claims: null as Record<string, unknown> | null,
  refreshedCookie: null as { name: string; value: string } | null,
}))

vi.mock('@supabase/ssr', () => ({
  createServerClient: (
    _url: string,
    _key: string,
    options: {
      cookies: {
        setAll: (
          cookies: { name: string; value: string; options: object }[],
          headers: Record<string, string>,
        ) => void
      }
    },
  ) => ({
    auth: {
      getClaims: async () => {
        if (session.refreshedCookie) {
          options.cookies.setAll([{ ...session.refreshedCookie, options: { path: '/' } }], {
            'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
          })
        }
        return { data: session.claims ? { claims: session.claims } : null, error: null }
      },
    },
  }),
}))

vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co')
vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')

const { config, proxy } = await import('@/proxy')

function request(path: string, init?: { method?: string; headers?: Record<string, string> }) {
  return new NextRequest(new URL(path, 'https://nfclichnov.test'), init)
}

beforeEach(() => {
  session.claims = null
  session.refreshedCookie = null
})

describe('proxy', () => {
  it('runs for /admin and below only', () => {
    expect(config.matcher).toEqual(['/admin', '/admin/:path*'])
  })

  it('sends visitors without a session to the login page', async () => {
    const response = await proxy(request('/admin/clanky?q=derby'))
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe(
      'https://nfclichnov.test/admin/prihlaseni?zpet=%2Fadmin%2Fclanky%3Fq%3Dderby',
    )
  })

  it('lets everyone reach the login and password pages', async () => {
    for (const path of ['/admin/prihlaseni', '/admin/zapomenute-heslo', '/admin/overeni']) {
      const response = await proxy(request(path))
      expect(response.headers.get('location')).toBeNull()
    }
  })

  it('never redirects server actions: they answer with their own error', async () => {
    const response = await proxy(
      request('/admin/clanky/novy', { method: 'POST', headers: { 'Next-Action': 'abc' } }),
    )
    expect(response.headers.get('location')).toBeNull()
  })

  it('lets signed-in visitors through; the page checks can_edit_content()', async () => {
    session.claims = { sub: 'u1' }
    const response = await proxy(request('/admin'))
    expect(response.headers.get('location')).toBeNull()
  })

  it('passes a refreshed session on to the browser', async () => {
    session.claims = { sub: 'u1' }
    session.refreshedCookie = { name: 'sb-project-auth-token', value: 'fresh' }
    const response = await proxy(request('/admin/clanky'))
    expect(response.cookies.get('sb-project-auth-token')?.value).toBe('fresh')
  })

  it('marks every admin response as private and not indexable', async () => {
    for (const response of [
      await proxy(request('/admin')),
      await proxy(request('/admin/prihlaseni')),
    ]) {
      expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow')
      expect(response.headers.get('cache-control')).toBe('private, no-store, max-age=0')
    }
  })
})
