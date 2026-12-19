'use client'

import { type ReactNode, useActionState, useRef, useState } from 'react'

import type { DeleteState } from '@/app/admin/(panel)/clanky/actions'
import { Notice, dangerButtonClass, inputClass } from '@/components/admin/form'
import { Button } from '@/components/ui/button'

type DeleteSectionProps = {
  /** Title of the post or gallery, to be typed to confirm. */
  title: string
  /** "Smazání článku" */
  heading: string
  /** What deleting does, and what to do instead. */
  description: ReactNode
  /** "Smazat článek" */
  buttonLabel: string
  /** "Smazat článek?" */
  question: string
  /** "Název článku", for screen readers. */
  inputLabel: string
  /** Server action that compares the title again and deletes; it redirects on success. */
  onDelete: (confirmation: FormDataEntryValue | null) => Promise<DeleteState>
}

/**
 * Deleting something, behind a dialog where the editor types its title. The server action
 * compares the title again before it deletes.
 */
export function DeleteSection({
  title,
  heading,
  description,
  buttonLabel,
  question,
  inputLabel,
  onDelete,
}: DeleteSectionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [confirmation, setConfirmation] = useState('')
  const [state, action, pending] = useActionState<DeleteState, FormData>(
    (_previous, formData) => onDelete(formData.get('potvrzeni')),
    { error: null },
  )
  const confirmed = confirmation.trim() === title.trim()

  return (
    <section aria-labelledby="smazat-nadpis" className="mt-16 border-t border-sand-200 pt-6">
      <h2 id="smazat-nadpis" className="type-eyebrow text-error">
        {heading}
      </h2>
      <p className="mt-2 max-w-[60ch] type-small">{description}</p>
      <button
        type="button"
        onClick={() => {
          setConfirmation('')
          dialogRef.current?.showModal()
        }}
        className={`${dangerButtonClass} mt-4`}
      >
        {buttonLabel}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="smazat-dialog-nadpis"
        className="m-auto w-[min(520px,calc(100%-40px))] rounded-lg bg-card p-6 text-ink-900 shadow-lg ring-1 ring-sand-200 backdrop:bg-brand-900/40 sm:rounded-xl sm:p-8"
      >
        <form action={action}>
          <h2 id="smazat-dialog-nadpis" className="type-h3 text-brand-900">
            {question}
          </h2>
          <p className="mt-3 type-small">Pro potvrzení opište název:</p>
          <p className="mt-2 font-bold">{title}</p>
          <label htmlFor="potvrzeni" className="sr-only">
            {inputLabel}
          </label>
          <input
            id="potvrzeni"
            name="potvrzeni"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
            className={`${inputClass} mt-3`}
          />
          {state.error && (
            <Notice tone="error" className="mt-4">
              {state.error}
            </Notice>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" disabled={!confirmed || pending} className={dangerButtonClass}>
              {pending ? 'Mažu…' : 'Smazat natrvalo'}
            </button>
            <Button variant="light" onClick={() => dialogRef.current?.close()}>
              Zrušit
            </Button>
          </div>
        </form>
      </dialog>
    </section>
  )
}
