import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { SendResult } from '@/lib/forms/mail'
import { createRateLimiter, ELAPSED_FIELD, HONEYPOT_FIELD } from '@/lib/forms/spam'
import { type SubmitContext, submitContact, submitRecruitment } from '@/lib/forms/submit'

const NOW = new Date(2026, 11, 19, 10, 0)

function contactForm(fields: Record<string, string> = {}): FormData {
  const formData = new FormData()
  const values = {
    name: 'Jana Nováková',
    email: 'jana@example.cz',
    phone: '',
    message: 'Dobrý den, kdy hrají Muži doma?',
    [HONEYPOT_FIELD]: '',
    [ELAPSED_FIELD]: '15000',
    ...fields,
  }
  for (const [name, value] of Object.entries(values)) formData.set(name, value)
  return formData
}

function recruitmentForm(fields: Record<string, string> = {}): FormData {
  const formData = new FormData()
  const values = {
    parentName: 'Petr Svoboda',
    email: 'petr@example.cz',
    phone: '604 123 456',
    childName: 'Adam Svoboda',
    birthYear: '2018',
    team: '',
    note: 'Hrál rok za Frenštát.',
    [ELAPSED_FIELD]: '40000',
    ...fields,
  }
  for (const [name, value] of Object.entries(values)) formData.set(name, value)
  return formData
}

function context(result: SendResult = 'sent', limit = 5): SubmitContext {
  return {
    ip: '203.0.113.7',
    now: NOW,
    limiter: createRateLimiter({ limit, windowMs: 600_000 }),
    send: vi.fn(async () => result),
  }
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('submitContact', () => {
  it('sends a valid form as one e-mail to the club', async () => {
    const ctx = context()
    expect(await submitContact(contactForm(), ctx)).toEqual({ status: 'sent', errors: {} })
    expect(ctx.send).toHaveBeenCalledTimes(1)
    const [kind, mail] = vi.mocked(ctx.send).mock.calls[0]
    expect(kind).toBe('contact')
    expect(mail.subject).toBe('Zpráva z webu: Jana Nováková')
    expect(mail.replyTo).toBe('jana@example.cz')
    expect(mail.text).toContain('Telefon: neuvedeno')
    expect(mail.text).toContain('Dobrý den, kdy hrají Muži doma?')
  })

  it('pretends success for a filled honeypot and sends nothing', async () => {
    const ctx = context()
    const state = await submitContact(contactForm({ [HONEYPOT_FIELD]: 'http://spam' }), ctx)
    expect(state.status).toBe('sent')
    expect(ctx.send).not.toHaveBeenCalled()
  })

  it('blocks a form sent too fast or without the fill time', async () => {
    const ctx = context()
    expect((await submitContact(contactForm({ [ELAPSED_FIELD]: '900' }), ctx)).status).toBe(
      'blocked',
    )
    const withoutTime = contactForm()
    withoutTime.delete(ELAPSED_FIELD)
    expect((await submitContact(withoutTime, ctx)).status).toBe('blocked')
    expect(ctx.send).not.toHaveBeenCalled()
  })

  it('shows field errors, not the spam message, for an empty form sent at once', async () => {
    const ctx = context()
    const state = await submitContact(
      contactForm({ name: '', email: '', message: '', [ELAPSED_FIELD]: '400' }),
      ctx,
    )
    expect(state.status).toBe('invalid')
    expect(Object.keys(state.errors)).toEqual(['name', 'email', 'message'])
  })

  it('returns the field errors and sends nothing', async () => {
    const ctx = context()
    const state = await submitContact(contactForm({ email: 'jana', message: '' }), ctx)
    expect(state.status).toBe('invalid')
    expect(Object.keys(state.errors)).toEqual(['email', 'message'])
    expect(ctx.send).not.toHaveBeenCalled()
  })

  it('shows the fallback when sending is not configured or fails', async () => {
    expect((await submitContact(contactForm(), context('not-configured'))).status).toBe(
      'unavailable',
    )
    expect((await submitContact(contactForm(), context('failed'))).status).toBe('failed')
  })

  it('limits sends per address, but invalid attempts do not count', async () => {
    const ctx = context('sent', 1)
    await submitContact(contactForm({ email: '' }), ctx)
    expect((await submitContact(contactForm(), ctx)).status).toBe('sent')
    expect((await submitContact(contactForm(), ctx)).status).toBe('limited')
    expect(ctx.send).toHaveBeenCalledTimes(1)
    // The recruitment form has its own limit.
    expect((await submitRecruitment(recruitmentForm(), ctx)).status).toBe('sent')
  })
})

describe('submitRecruitment', () => {
  it('sends the child, the year, the team and the parent', async () => {
    const ctx = context()
    const state = await submitRecruitment(recruitmentForm({ team: 'mladsi-pripravka' }), ctx)
    expect(state.status).toBe('sent')
    const [kind, mail] = vi.mocked(ctx.send).mock.calls[0]
    expect(kind).toBe('recruitment')
    expect(mail.subject).toBe('Nábor z webu: Adam Svoboda (2018), Mladší přípravka')
    expect(mail.replyTo).toBe('petr@example.cz')
    expect(mail.text).toContain('Rok narození: 2018')
    expect(mail.text).toContain('Telefon: 604 123 456')
    expect(mail.text).toContain('Hrál rok za Frenštát.')
  })

  it('says so when the parent does not know the team', async () => {
    const ctx = context()
    await submitRecruitment(recruitmentForm({ team: '', note: '' }), ctx)
    const [, mail] = vi.mocked(ctx.send).mock.calls[0]
    expect(mail.subject).toBe('Nábor z webu: Adam Svoboda (2018), tým neuveden')
    expect(mail.text).toContain('Tým: rodič neví, poraďte')
    expect(mail.text).toContain('bez poznámky')
  })

  it('validates the year against the date of the request', async () => {
    const state = await submitRecruitment(recruitmentForm({ birthYear: '2025' }), context())
    expect(state).toEqual({
      status: 'invalid',
      errors: { birthYear: 'Rok narození má být mezi 2007 a 2023.' },
    })
  })
})
