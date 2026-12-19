import { describe, expect, it } from 'vitest'

import {
  checkSpam,
  clientIp,
  createRateLimiter,
  ELAPSED_FIELD,
  HONEYPOT_FIELD,
  MIN_FILL_MS,
} from '@/lib/forms/spam'

function form(fields: Record<string, string>): FormData {
  const formData = new FormData()
  for (const [name, value] of Object.entries(fields)) formData.set(name, value)
  return formData
}

describe('checkSpam', () => {
  it('lets a form through that took a person long enough', () => {
    expect(checkSpam(form({ [ELAPSED_FIELD]: '12000', [HONEYPOT_FIELD]: '' }))).toBe('ok')
    expect(checkSpam(form({ [ELAPSED_FIELD]: String(MIN_FILL_MS) }))).toBe('ok')
  })

  it('catches a filled honeypot before anything else', () => {
    expect(
      checkSpam(form({ [HONEYPOT_FIELD]: 'https://spam.example', [ELAPSED_FIELD]: '9000' })),
    ).toBe('honeypot')
    expect(checkSpam(form({ [HONEYPOT_FIELD]: 'x' }))).toBe('honeypot')
  })

  it('ignores a honeypot that holds only whitespace', () => {
    expect(checkSpam(form({ [HONEYPOT_FIELD]: '  ', [ELAPSED_FIELD]: '5000' }))).toBe('ok')
  })

  it('rejects a form sent in under three seconds', () => {
    expect(checkSpam(form({ [ELAPSED_FIELD]: String(MIN_FILL_MS - 1) }))).toBe('too-fast')
    expect(checkSpam(form({ [ELAPSED_FIELD]: '0' }))).toBe('too-fast')
    expect(checkSpam(form({ [ELAPSED_FIELD]: '-5000' }))).toBe('too-fast')
  })

  it('rejects a form without the fill time (sent without the page script)', () => {
    expect(checkSpam(form({}))).toBe('too-fast')
    expect(checkSpam(form({ [ELAPSED_FIELD]: 'soon' }))).toBe('too-fast')
  })
})

describe('clientIp', () => {
  it('takes the first x-forwarded-for address', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }))).toBe(
      '203.0.113.7',
    )
  })

  it('falls back to x-real-ip and then to „unknown"', () => {
    expect(clientIp(new Headers({ 'x-real-ip': '198.51.100.2' }))).toBe('198.51.100.2')
    expect(clientIp(new Headers())).toBe('unknown')
    expect(clientIp(new Headers({ 'x-forwarded-for': ' ' }))).toBe('unknown')
  })
})

describe('createRateLimiter', () => {
  it('allows the limit within the window and blocks the next send', () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 })
    expect(limiter.allow('a', 0)).toBe(true)
    expect(limiter.allow('a', 100)).toBe(true)
    expect(limiter.allow('a', 200)).toBe(false)
    expect(limiter.allow('b', 200)).toBe(true)
  })

  it('allows again once old sends leave the window', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 })
    expect(limiter.allow('a', 0)).toBe(true)
    expect(limiter.allow('a', 999)).toBe(false)
    expect(limiter.allow('a', 1000)).toBe(true)
  })

  it('forgets an address at the next send once its sends left the window', () => {
    const limiter = createRateLimiter({ limit: 5, windowMs: 1000 })
    limiter.allow('a', 0)
    limiter.allow('b', 500)
    expect(limiter.size()).toBe(2)
    limiter.allow('c', 1200)
    // „a" sent last at 0, so it is gone; „b" is still inside the window.
    expect(limiter.size()).toBe(2)
    limiter.allow('c', 2000)
    expect(limiter.size()).toBe(1)
  })

  it('stays bounded when many addresses send once', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 3 })
    for (const key of ['a', 'b', 'c', 'd']) expect(limiter.allow(key, 0)).toBe(true)
    // „a" was forgotten to make room for „d", so it may send again; „d" may not.
    expect(limiter.allow('a', 1)).toBe(true)
    expect(limiter.allow('d', 1)).toBe(false)
  })
})
