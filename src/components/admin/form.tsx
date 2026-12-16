import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

/**
 * Admin form parts. DESIGN.md section 6 (Formuláře): fields on paper, 1px line, 2px club green
 * focus, errors in --color-error, labels in eyebrow style. 16px text so phones do not zoom.
 */
export const inputClass = cx(
  'block w-full border border-line bg-paper px-3 py-2.5 text-[16px] leading-snug text-ink',
  'placeholder:text-ink/50 focus-visible:outline-2 focus-visible:outline-offset-[-1px]',
  'focus-visible:outline-club-green aria-invalid:border-error',
  'disabled:cursor-not-allowed disabled:bg-paper-2 disabled:text-ink/60',
)

/** Small secondary buttons inside the forms (reorder, remove, upload). */
export const smallButtonClass = cx(
  'inline-flex min-h-10 items-center justify-center gap-1.5 border border-ink/40 px-3 text-[15px]',
  'font-bold text-ink hover:border-ink hover:bg-paper-2 disabled:cursor-not-allowed disabled:opacity-50',
)

/** Destructive action: error red outline, filled on hover. */
export const dangerButtonClass = cx(
  'inline-flex items-center justify-center border-2 border-error px-5 py-3 text-button text-error',
  'hover:bg-error hover:text-white disabled:cursor-not-allowed disabled:opacity-50',
)

/** Ids for a field's hint and error, for `aria-describedby`. */
export function describedBy(id: string, { hint, error }: { hint?: boolean; error?: boolean }) {
  return cx(hint && `${id}-napoveda`, error && `${id}-chyba`) || undefined
}

type FieldProps = {
  id: string
  label: string
  required?: boolean
  /** Right of the label, such as a character counter. */
  aside?: ReactNode
  hint?: ReactNode
  error?: string
  children: ReactNode
  className?: string
}

export function Field({
  id,
  label,
  required,
  aside,
  hint,
  error,
  children,
  className,
}: FieldProps) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-eyebrow text-ink/80">
          {label}
          {required && (
            <span aria-hidden="true" className="text-error">
              {' '}
              *
            </span>
          )}
        </label>
        {aside}
      </div>
      <div className="mt-2">{children}</div>
      {hint && (
        <p id={`${id}-napoveda`} className="mt-1.5 text-small text-ink/70">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-chyba`} className="mt-1.5 text-small font-medium text-error">
          {error}
        </p>
      )}
    </div>
  )
}

type NoticeProps = {
  tone: 'success' | 'error' | 'info'
  children: ReactNode
  className?: string
}

/** A message above or in a form: a 4px bar on the left in green or error red. */
export function Notice({ tone, children, className }: NoticeProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'border-l-4 bg-paper-2 px-4 py-3 text-small',
        tone === 'success' && 'border-club-green',
        tone === 'error' && 'border-error text-error',
        tone === 'info' && 'border-forest',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Section heading inside the editor's columns. */
export function PanelHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="border-b border-line pb-2 text-eyebrow text-forest">
      {children}
    </h2>
  )
}
