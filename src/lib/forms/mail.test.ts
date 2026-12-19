import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const send = vi.fn()

vi.mock('server-only', () => ({}))
vi.mock('resend', () => ({
  Resend: vi.fn(function Resend() {
    return { emails: { send } }
  }),
}))

const { mailConfig, sendFormMail } = await import('@/lib/forms/mail')

const ENV = {
  RESEND_API_KEY: 're_test',
  FORMS_FROM: 'Web NFC Lichnov <web@nfclichnov.cz>',
  FORMS_TO_CONTACT: 'nfclichnov@seznam.cz',
  FORMS_TO_RECRUITMENT: 'mladez@example.cz, trener@example.cz',
}

const MAIL = { subject: 'Zpráva z webu: Jana', text: 'Ahoj', replyTo: 'jana@example.cz' }

let errorLog: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  send.mockReset()
  errorLog = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  errorLog.mockRestore()
})

describe('mailConfig', () => {
  it('reads the key, the sender and the recipients of each form', () => {
    expect(mailConfig('contact', ENV)).toEqual({
      ok: true,
      apiKey: 're_test',
      from: 'Web NFC Lichnov <web@nfclichnov.cz>',
      to: ['nfclichnov@seznam.cz'],
    })
    expect(mailConfig('recruitment', ENV)).toMatchObject({
      ok: true,
      to: ['mladez@example.cz', 'trener@example.cz'],
    })
  })

  it('lists every missing variable', () => {
    expect(mailConfig('contact', {})).toEqual({
      ok: false,
      missing: ['RESEND_API_KEY', 'FORMS_FROM', 'FORMS_TO_CONTACT'],
    })
    expect(mailConfig('recruitment', { ...ENV, FORMS_TO_RECRUITMENT: ' , ' })).toEqual({
      ok: false,
      missing: ['FORMS_TO_RECRUITMENT'],
    })
    expect(mailConfig('contact', { ...ENV, RESEND_API_KEY: '  ' })).toEqual({
      ok: false,
      missing: ['RESEND_API_KEY'],
    })
  })
})

describe('sendFormMail', () => {
  it('does not call Resend and logs the missing env when the config is incomplete', async () => {
    const result = await sendFormMail('recruitment', MAIL, { ...ENV, FORMS_TO_RECRUITMENT: '' })
    expect(result).toBe('not-configured')
    expect(send).not.toHaveBeenCalled()
    expect(errorLog).toHaveBeenCalledWith(expect.stringContaining('FORMS_TO_RECRUITMENT'))
  })

  it('sends a plain-text e-mail with the sender as reply-to', async () => {
    send.mockResolvedValue({ data: { id: 'email_1' }, error: null, headers: null })
    expect(await sendFormMail('contact', MAIL, ENV)).toBe('sent')
    expect(send).toHaveBeenCalledWith({
      from: ENV.FORMS_FROM,
      to: ['nfclichnov@seznam.cz'],
      replyTo: 'jana@example.cz',
      subject: 'Zpráva z webu: Jana',
      text: 'Ahoj',
    })
  })

  it('reports a refused e-mail as failed', async () => {
    send.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'Invalid from', statusCode: 422 },
      headers: null,
    })
    expect(await sendFormMail('contact', MAIL, ENV)).toBe('failed')
    expect(errorLog).toHaveBeenCalled()
  })

  it('reports a network error as failed instead of throwing', async () => {
    send.mockRejectedValue(new Error('fetch failed'))
    expect(await sendFormMail('contact', MAIL, ENV)).toBe('failed')
  })
})
