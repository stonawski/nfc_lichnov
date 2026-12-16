import { describe, expect, it } from 'vitest'

import { decideAccess, isTransientAuthError } from '@/lib/admin/access'

describe('decideAccess', () => {
  it('lets in a signed-in user for whom can_edit_content() is true', () => {
    expect(decideAccess({ userId: 'u1', canEdit: true, checkFailed: false })).toBe('editor')
  })

  it('needs a session first, whatever the permission says', () => {
    expect(decideAccess({ userId: null, canEdit: true, checkFailed: false })).toBe('signed-out')
  })

  it('refuses signed-in users without the permission', () => {
    expect(decideAccess({ userId: 'u1', canEdit: false, checkFailed: false })).toBe('forbidden')
    expect(decideAccess({ userId: 'u1', canEdit: null, checkFailed: false })).toBe('forbidden')
  })

  it('accepts only the boolean true', () => {
    for (const canEdit of ['true', 1, {}, [true]]) {
      expect(decideAccess({ userId: 'u1', canEdit, checkFailed: false })).toBe('forbidden')
    }
  })

  it('fails closed when a check could not run', () => {
    expect(decideAccess({ userId: 'u1', canEdit: true, checkFailed: true })).toBe('error')
    expect(
      decideAccess({ userId: null, sessionUnknown: true, canEdit: null, checkFailed: false }),
    ).toBe('error')
  })
})

describe('isTransientAuthError', () => {
  it('is true for network failures and server errors', () => {
    expect(isTransientAuthError({ name: 'AuthRetryableFetchError', status: 0 })).toBe(true)
    expect(isTransientAuthError({ name: 'AuthApiError', status: 503 })).toBe(true)
  })

  it('is false for a missing or invalid session', () => {
    expect(isTransientAuthError(null)).toBe(false)
    expect(isTransientAuthError({ name: 'AuthSessionMissingError', status: 400 })).toBe(false)
    expect(isTransientAuthError({ name: 'AuthApiError', status: 403 })).toBe(false)
  })
})
