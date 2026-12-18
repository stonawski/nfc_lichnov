import { describe, expect, it } from 'vitest'

import {
  articleEditPath,
  articlePreviewPath,
  galleryEditPath,
  galleryPreviewPath,
  isAdminPath,
  isPublicAdminPath,
  loginUrl,
  safeReturnPath,
} from '@/lib/admin/paths'

describe('isPublicAdminPath', () => {
  it('lists the sign-in and password pages', () => {
    for (const path of [
      '/admin/prihlaseni',
      '/admin/prihlaseni/',
      '/admin/zapomenute-heslo',
      '/admin/nove-heslo',
      '/admin/overeni',
    ]) {
      expect(isPublicAdminPath(path)).toBe(true)
    }
  })

  it('keeps everything else behind the guard', () => {
    for (const path of ['/admin', '/admin/', '/admin/clanky', '/admin/prihlaseni-x', '/']) {
      expect(isPublicAdminPath(path)).toBe(false)
    }
  })
})

describe('isAdminPath', () => {
  it('matches /admin by segment', () => {
    expect(isAdminPath('/admin')).toBe(true)
    expect(isAdminPath('/admin/clanky')).toBe(true)
    expect(isAdminPath('/administrace')).toBe(false)
    expect(isAdminPath('/aktuality')).toBe(false)
  })
})

describe('safeReturnPath', () => {
  it('keeps admin pages with their query', () => {
    expect(safeReturnPath('/admin/clanky')).toBe('/admin/clanky')
    expect(safeReturnPath('/admin/clanky?q=derby')).toBe('/admin/clanky?q=derby')
  })

  it('falls back to the dashboard for anything else', () => {
    for (const value of [
      undefined,
      null,
      '',
      'admin',
      'https://evil.example/admin',
      '//evil.example/admin',
      '/\\evil.example',
      '/aktuality',
      '/administrace',
      '/admin/prihlaseni',
      '/admin/../aktuality',
    ]) {
      expect(safeReturnPath(value)).toBe('/admin')
    }
  })
})

describe('loginUrl', () => {
  it('remembers where to return and adds a notice', () => {
    expect(loginUrl()).toBe('/admin/prihlaseni')
    expect(loginUrl('/admin')).toBe('/admin/prihlaseni')
    expect(loginUrl('/admin/clanky')).toBe('/admin/prihlaseni?zpet=%2Fadmin%2Fclanky')
    expect(loginUrl('/admin/clanky', 'opravneni')).toBe(
      '/admin/prihlaseni?zpet=%2Fadmin%2Fclanky&stav=opravneni',
    )
    expect(loginUrl('https://evil.example', 'odhlaseno')).toBe('/admin/prihlaseni?stav=odhlaseno')
  })
})

describe('article paths', () => {
  it('builds the editor and preview URLs', () => {
    const id = '3f2c9a52-6b1e-4d0a-9c7e-1a2b3c4d5e6f'
    expect(articleEditPath(id)).toBe(`/admin/clanky/${id}`)
    expect(articlePreviewPath(id)).toBe(`/admin/clanky/${id}/nahled`)
  })
})

describe('gallery paths', () => {
  it('builds the editor and preview URLs', () => {
    const id = '67d05f7c-2226-4698-bf60-63d36edb0a71'
    expect(galleryEditPath(id)).toBe(`/admin/galerie/${id}`)
    expect(galleryPreviewPath(id)).toBe(`/admin/galerie/${id}/nahled`)
  })

  it('may be returned to after signing in', () => {
    expect(safeReturnPath('/admin/galerie/nova')).toBe('/admin/galerie/nova')
  })
})
