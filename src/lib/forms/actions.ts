'use server'

import { headers } from 'next/headers'

import { sendFormMail } from '@/lib/forms/mail'
import type { ContactField, RecruitmentField } from '@/lib/forms/fields'
import { clientIp, createRateLimiter, FORM_RATE_LIMIT } from '@/lib/forms/spam'
import type { FormState } from '@/lib/forms/state'
import { type SubmitContext, submitContact, submitRecruitment } from '@/lib/forms/submit'

/**
 * Server actions of the public forms (/kontakt, /nabor). Public on purpose: no session, no
 * Supabase. They only send an e-mail to the club; see `src/lib/forms/submit.ts` for the steps.
 */

const limiter = createRateLimiter(FORM_RATE_LIMIT)

async function context(): Promise<SubmitContext> {
  return { ip: clientIp(await headers()), now: new Date(), limiter, send: sendFormMail }
}

export async function sendContactForm(
  _previous: FormState<ContactField>,
  formData: FormData,
): Promise<FormState<ContactField>> {
  return submitContact(formData, await context())
}

export async function sendRecruitmentForm(
  _previous: FormState<RecruitmentField>,
  formData: FormData,
): Promise<FormState<RecruitmentField>> {
  return submitRecruitment(formData, await context())
}
