import type { FormKind, SendResult } from '@/lib/forms/mail'
import { contactMail, type FormMail, recruitmentMail } from '@/lib/forms/messages'
import {
  CONTACT_FIELDS,
  type ContactField,
  RECRUITMENT_FIELDS,
  type RecruitmentField,
} from '@/lib/forms/fields'
import {
  contactSchema,
  formValues,
  recruitmentSchema,
  validate,
  type Validation,
} from '@/lib/forms/schema'
import { checkSpam, type RateLimiter } from '@/lib/forms/spam'
import type { FormState } from '@/lib/forms/state'

/** What the server action passes in, so the steps can be tested without a request or Resend. */
export type SubmitContext = {
  ip: string
  now: Date
  limiter: RateLimiter
  send: (kind: FormKind, mail: FormMail) => Promise<SendResult>
}

const SEND_STATUS: Record<SendResult, FormState<string>['status']> = {
  sent: 'sent',
  'not-configured': 'unavailable',
  failed: 'failed',
}

/**
 * One form submission: honeypot, validation, fill time, rate limit, e-mail. Validation comes
 * before the fill time, so a person who presses „Odeslat" on an empty form at once sees the
 * field errors, and before the rate limit, so fixing a typo does not use up the limit.
 */
async function submit<F extends string, D>(
  kind: FormKind,
  fields: readonly F[],
  check: (values: Record<F, string>) => Validation<D, F>,
  compose: (data: D) => FormMail,
  formData: FormData,
  context: SubmitContext,
): Promise<FormState<F>> {
  const reply = (status: FormState<F>['status']): FormState<F> => ({ status, errors: {} })

  const verdict = checkSpam(formData)
  if (verdict === 'honeypot') {
    console.warn(`[forms] ${kind} form: honeypot filled, nothing sent`)
    return reply('sent')
  }

  const result = check(formValues(formData, fields))
  if (!result.ok) return { status: 'invalid', errors: result.errors }

  if (verdict === 'too-fast') {
    console.warn(`[forms] ${kind} form: sent too fast or without the page script, nothing sent`)
    return reply('blocked')
  }

  if (!context.limiter.allow(`${kind}:${context.ip}`, context.now.getTime())) {
    console.warn(`[forms] ${kind} form: rate limit reached, nothing sent`)
    return reply('limited')
  }

  const sent = await context.send(kind, compose(result.data))
  return reply(SEND_STATUS[sent])
}

export function submitContact(
  formData: FormData,
  context: SubmitContext,
): Promise<FormState<ContactField>> {
  return submit(
    'contact',
    CONTACT_FIELDS,
    (values) => validate(contactSchema, values),
    contactMail,
    formData,
    context,
  )
}

export function submitRecruitment(
  formData: FormData,
  context: SubmitContext,
): Promise<FormState<RecruitmentField>> {
  return submit(
    'recruitment',
    RECRUITMENT_FIELDS,
    (values) => validate(recruitmentSchema(context.now), values),
    recruitmentMail,
    formData,
    context,
  )
}
