'use client'

import { useState } from 'react'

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
        <ProblemNotice status={state.status} texts={texts} ref={noticeRef} />
        <SubmitRow pending={pending} texts={texts} />
      </form>
    </div>
  )
}
