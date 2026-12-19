import 'server-only'

import { Resend } from 'resend'

import type { FormMail } from '@/lib/forms/messages'

/**
 * Sends a form as an e-mail through Resend. All configuration comes from the environment
 * (`.env.example`): RESEND_API_KEY, FORMS_FROM and one recipient variable per form. Nothing is
 * stored anywhere. Missing configuration never throws: it is logged and the form shows the club
 * e-mail instead.
 */

export type FormKind = 'contact' | 'recruitment'

const RECIPIENT_ENV: Record<FormKind, string> = {
  contact: 'FORMS_TO_CONTACT',
  recruitment: 'FORMS_TO_RECRUITMENT',
}

type Env = Record<string, string | undefined>

export type MailConfig =
  { ok: true; apiKey: string; from: string; to: string[] } | { ok: false; missing: string[] }

/** Reads the config of one form. A recipient variable may list several addresses, comma separated. */
export function mailConfig(kind: FormKind, env: Env = process.env): MailConfig {
  const apiKey = env.RESEND_API_KEY?.trim() ?? ''
  const from = env.FORMS_FROM?.trim() ?? ''
  const recipientName = RECIPIENT_ENV[kind]
  const to = (env[recipientName] ?? '')
    .split(',')
    .map((address) => address.trim())
    .filter(Boolean)

  const missing = [
    !apiKey && 'RESEND_API_KEY',
    !from && 'FORMS_FROM',
    to.length === 0 && recipientName,
  ].filter((name): name is string => Boolean(name))

  return missing.length > 0 ? { ok: false, missing } : { ok: true, apiKey, from, to }
}

export type SendResult = 'sent' | 'not-configured' | 'failed'

export async function sendFormMail(
  kind: FormKind,
  mail: FormMail,
  env: Env = process.env,
): Promise<SendResult> {
  const config = mailConfig(kind, env)
  if (!config.ok) {
    console.error(`[forms] ${kind} form cannot send, missing env: ${config.missing.join(', ')}`)
    return 'not-configured'
  }

  try {
    const { error } = await new Resend(config.apiKey).emails.send({
      from: config.from,
      to: config.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      text: mail.text,
    })
    if (error) {
      console.error(
        `[forms] ${kind} form: Resend refused the e-mail (${error.name}): ${error.message}`,
      )
      return 'failed'
    }
    return 'sent'
  } catch (error) {
    console.error(`[forms] ${kind} form: sending failed`, error)
    return 'failed'
  }
}
