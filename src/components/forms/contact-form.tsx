'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState } from 'react'

import {
  FormSuccess,
  formCardClass,
  Honeypot,
  NoScriptNotice,
  ProblemNotice,
  SubmitRow,
  useFormSubmit,
} from '@/components/forms/form-kit'
import { TextAreaField, TextField } from '@/components/ui/field'
import { scrollBehavior } from '@/components/ui/use-rail'
import { CONTACT_FORM_ID, CONTACT_TOPIC_PARAM, contactTopicMessage } from '@/content/contact'
import { contactFormTexts as texts } from '@/content/forms'
import { sendContactForm } from '@/lib/forms/actions'
import { CONTACT_FIELDS, type ContactField, LIMITS } from '@/lib/forms/fields'

const ID_PREFIX = 'kontakt'

const FIELD_IDS: Record<ContactField, string> = {
  name: `${ID_PREFIX}-jmeno`,
  email: `${ID_PREFIX}-email`,
  phone: `${ID_PREFIX}-telefon`,
  message: `${ID_PREFIX}-zprava`,
}

function fieldId(field: ContactField): string {
  return FIELD_IDS[field]
}

/**
 * A link with `?tema=spoluprace` (contactFormHref) starts the message, unless the visitor has
 * already written something. Also on a link within /kontakt („Partnerství"), which keeps the form
 * mounted: Next does not scroll to `#napiste-nam` then, so this does. The page is static, so the
 * search params are read in the browser (inside a Suspense boundary).
 */
function TopicPrefill() {
  const topic = useSearchParams().get(CONTACT_TOPIC_PARAM)
  const mounted = useRef(false)

  useEffect(() => {
    const later = mounted.current
    mounted.current = true
    const message = contactTopicMessage(topic)
    if (!message) return
    const field = document.getElementById(FIELD_IDS.message)
    if (field instanceof HTMLTextAreaElement && field.value.trim() === '') field.value = message
    if (later && window.location.hash === `#${CONTACT_FORM_ID}`) {
      document.getElementById(CONTACT_FORM_ID)?.scrollIntoView({ behavior: scrollBehavior() })
    }
  }, [topic])

  return null
}

/** The contact form on /kontakt: jméno, e-mail, telefon (nepovinný), zpráva. */
export function ContactForm() {
  // A new key brings back an empty form after a successful send.
  const [round, setRound] = useState(0)
  return <ContactFormBody key={round} onAgain={() => setRound((value) => value + 1)} />
}

function ContactFormBody({ onAgain }: { onAgain: () => void }) {
  const { state, pending, onSubmit, noticeRef } = useFormSubmit(
    sendContactForm,
    CONTACT_FIELDS,
    fieldId,
  )
  const { errors } = state

  if (state.status === 'sent') {
    return (
      <div className={formCardClass}>
        <FormSuccess texts={texts} onAgain={onAgain} />
      </div>
    )
  }

  return (
    <div className={formCardClass}>
      <NoScriptNotice texts={texts} />
      <form method="post" noValidate onSubmit={onSubmit} className="relative grid gap-6">
        <Honeypot idPrefix={ID_PREFIX} />
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
          <TextField
            id={FIELD_IDS.name}
            name="name"
            label="Jméno"
            autoComplete="name"
            required
            maxLength={LIMITS.name}
            error={errors.name}
          />
          <TextField
            id={FIELD_IDS.email}
            name="email"
            type="email"
            label="E-mail"
            autoComplete="email"
            required
            maxLength={LIMITS.email}
            error={errors.email}
          />
        </div>
        <TextField
          id={FIELD_IDS.phone}
          name="phone"
          type="tel"
          label="Telefon"
          optional
          hint="Když chcete, abychom vám zavolali."
          autoComplete="tel"
          maxLength={LIMITS.phone}
          error={errors.phone}
          className="sm:max-w-[calc(50%-0.5rem)]"
        />
        <TextAreaField
          id={FIELD_IDS.message}
          name="message"
          label="Zpráva"
          rows={6}
          required
          maxLength={LIMITS.message}
          error={errors.message}
        />
        <Suspense fallback={null}>
          <TopicPrefill />
        </Suspense>
        <ProblemNotice status={state.status} texts={texts} ref={noticeRef} />
        <SubmitRow pending={pending} texts={texts} />
      </form>
    </div>
  )
}
