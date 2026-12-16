import { describe, expect, it } from 'vitest'

import { authErrorMessage } from '@/lib/admin/auth-errors'

describe('authErrorMessage', () => {
  it('translates Supabase error codes', () => {
    expect(authErrorMessage({ code: 'invalid_credentials', status: 400 }, 'sign-in')).toBe(
      'Nesprávný e-mail nebo heslo.',
    )
    expect(authErrorMessage({ code: 'same_password', status: 422 }, 'update-password')).toBe(
      'Nové heslo musí být jiné než současné.',
    )
    expect(authErrorMessage({ code: 'otp_expired', status: 403 }, 'callback')).toBe(
      'Odkaz vypršel. Požádejte o nový.',
    )
  })

  it('recognises rate limits and network failures', () => {
    expect(authErrorMessage({ status: 429 }, 'reset')).toMatch(/Příliš mnoho pokusů/)
    expect(authErrorMessage({ name: 'AuthRetryableFetchError', status: 0 }, 'sign-in')).toMatch(
      /Nepodařilo se spojit/,
    )
  })

  it('treats an old-style 400 on sign-in as wrong credentials', () => {
    expect(authErrorMessage({ status: 400 }, 'sign-in')).toBe('Nesprávný e-mail nebo heslo.')
  })

  it('falls back to a Czech message per action', () => {
    expect(authErrorMessage({ code: 'unexpected_failure', status: 500 }, 'reset')).toMatch(
      /^E-mail pro obnovu hesla/,
    )
    expect(authErrorMessage(null, 'update-password')).toMatch(/^Heslo se nepodařilo změnit/)
  })
})
