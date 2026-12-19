'use client'

import { ArrowRight, Check } from 'lucide-react'
import Link from 'next/link'
import {
  type FormEvent,
  type RefObject,
  startTransition,
  useActionState,
  useEffect,
  useRef,
} from 'react'

import { Button } from '@/components/ui/button'
import { Notice, noticeLinkClass } from '@/components/ui/notice'
import { club, clubEmailHref, clubPhoneHref } from '@/config/club'
import { cx } from '@/lib/cx'
import { type FormTexts, PRIVACY_PATH, privacyLinkText } from '@/content/forms'
import { ELAPSED_FIELD, HONEYPOT_FIELD } from '@/lib/forms/spam'
import { type FormState, initialFormState } from '@/lib/forms/state'

type FormAction<F extends string> = (
  previous: FormState<F>,
  formData: FormData,
) => Promise<FormState<F>>

type Status = FormState<string>['status']

/** A valid form that still did not reach the club: no config, a failed send, spam check, limit. */
function isProblem(status: Status): status is Exclude<Status, 'idle' | 'invalid' | 'sent'> {
  return status !== 'idle' && status !== 'invalid' && status !== 'sent'
}

/**
 * Runs a form's server action from `onSubmit`: React does not reset the fields (they keep what
 * was typed after an error), and the fill time is measured with the browser's own clock from the
 * first render. After an error the first invalid field gets the focus (DESIGN.md v2, 7, Formuláře);
 * after a problem with sending, the notice with the phone and e-mail does (pass `noticeRef` to
 * `ProblemNotice`), so the focus never falls back to the page.
 */
export function useFormSubmit<F extends string>(
  action: FormAction<F>,
  fields: readonly F[],
  fieldId: (field: F) => string,
) {
  const [state, formAction, pending] = useActionState(action, initialFormState<F>())
  const shownAt = useRef<number | null>(null)
  const noticeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    shownAt.current = performance.now()
  }, [])

  useEffect(() => {
    if (isProblem(state.status)) {
      noticeRef.current?.focus()
      return
    }
    if (state.status !== 'invalid') return
    const first = fields.find((field) => state.errors[field])
    if (first) document.getElementById(fieldId(first))?.focus()
  }, [state, fields, fieldId])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const formData = new FormData(event.currentTarget)
    const start = shownAt.current ?? performance.now()
    formData.set(ELAPSED_FIELD, String(Math.round(performance.now() - start)))
    startTransition(() => formAction(formData))
  }

  return { state, pending, onSubmit, noticeRef }
}

/** The honeypot: hidden from people and screen readers, skipped by the keyboard. */
export function Honeypot({ idPrefix }: { idPrefix: string }) {
  const id = `${idPrefix}-web`
  return (
    <div aria-hidden="true" className="sr-only">
      <label htmlFor={id}>Toto pole nevyplňujte</label>
      <input id={id} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
    </div>
  )
}

/** Keeps the word before the phone and before the e-mail on their line. */
const NBSP = '\u00a0'

/** „Zavolej nám na 604 277 488 nebo napiš na nfclichnov@seznam.cz." with both as links. */
function ClubContact({ fallback }: { fallback: FormTexts['fallback'] }) {
  return (
    <>
      {fallback.call}
      {NBSP}
      <a href={clubPhoneHref} className={cx(noticeLinkClass, 'whitespace-nowrap')}>
        {club.phone}
      </a>{' '}
      {fallback.write}
      {NBSP}
      <a href={clubEmailHref} className={noticeLinkClass}>
        {club.email}
      </a>
      .
    </>
  )
}

/**
 * Error notice for a form that could not be sent, always with the club phone and e-mail as a way
 * out. It takes the focus (`noticeRef` from `useFormSubmit`).
 */
export function ProblemNotice({
  status,
  texts,
  ref,
}: {
  status: Status
  texts: FormTexts
  ref: RefObject<HTMLDivElement | null>
}) {
  if (!isProblem(status)) return null
  return (
    <div ref={ref} tabIndex={-1} className="rounded-lg">
      <Notice tone="error">
        <p>
          {texts.problems[status]} <ClubContact fallback={texts.fallback} />
        </p>
      </Notice>
    </div>
  )
}

/** Shown in place of the form when the browser runs no scripts (the forms need them). */
export function NoScriptNotice({ texts }: { texts: FormTexts }) {
  return (
    <noscript>
      <Notice tone="info" className="mb-6">
        <p>
          Formulář potřebuje zapnutý JavaScript. <ClubContact fallback={texts.fallback} />
        </p>
      </Notice>
    </noscript>
  )
}

/** Submit button and the privacy line under it. */
export function SubmitRow({ pending, texts }: { pending: boolean; texts: FormTexts }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button type="submit" disabled={pending} iconEnd={ArrowRight}>
          {pending ? 'Odesílám…' : texts.submit}
        </Button>
        <p role="status" className="sr-only">
          {pending ? 'Odesílám…' : ''}
        </p>
      </div>
      <p className="max-w-[70ch] type-small text-ink-500">
        {texts.privacy}{' '}
        <Link
          href={PRIVACY_PATH}
          className="font-bold text-brand-600 underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-900"
        >
          {privacyLinkText}
        </Link>
        .
      </p>
    </div>
  )
}

/**
 * Replaces the form once it is sent: h3 „Díky, ozveme se." and one sentence (DESIGN.md v2, 7,
 * Formuláře). The heading takes the focus, so keyboard and screen reader users hear the result.
 */
export function FormSuccess({ texts, onAgain }: { texts: FormTexts; onAgain: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <div className="flex flex-col items-start">
      <span className="flex size-12 items-center justify-center rounded-md bg-brand-50 text-brand-700">
        <Check size={24} aria-hidden="true" />
      </span>
      <h3 ref={heading} tabIndex={-1} className="mt-6 type-h3 text-brand-900">
        {texts.success.title}
      </h3>
      <p className="mt-3 max-w-[56ch] type-body text-ink-500">{texts.success.text}</p>
      <Button variant="light" size="sm" className="mt-8" onClick={onAgain}>
        {texts.again}
      </Button>
    </div>
  )
}

/** The white-on-card frame both forms sit in (DESIGN.md v2, 7, ContactCard look). */
export const formCardClass =
  'rounded-lg border border-sand-200 bg-card p-6 shadow-sm sm:rounded-xl md:p-10'
