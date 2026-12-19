import { ChevronDown, CircleAlert, Search } from 'lucide-react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

import { cx } from '@/lib/cx'

/**
 * Form fields (DESIGN.md v2, 7, Formuláře a pole). 48 px high, white, radius md, 1 px field-line
 * border (3:1), 16 px / 500 text on every screen size so phones do not zoom, ink-500
 * placeholder. Focus: 2 px brand-500 border plus the focus outline. Errors: `error` border and
 * text, `aria-invalid` and `aria-describedby`. Public forms and the admin use the same fields.
 */
export const fieldClass = cx(
  'block w-full min-h-12 rounded-md border border-field-line bg-white px-4 py-2.5',
  'type-body font-medium text-ink-900 placeholder:text-ink-500',
  'focus-visible:border-brand-500 focus-visible:ring-1 focus-visible:ring-brand-500 focus-visible:ring-inset',
  'aria-invalid:border-error aria-invalid:focus-visible:ring-error',
  'disabled:cursor-not-allowed disabled:bg-sand-100 disabled:text-ink-500',
)

/** Ids of a field's hint and error, joined for `aria-describedby`. */
export function describedBy(id: string, { hint, error }: { hint?: boolean; error?: boolean }) {
  return cx(hint && `${id}-napoveda`, error && `${id}-chyba`) || undefined
}

type FieldProps = {
  id: string
  label: ReactNode
  /** Adds „(nepovinné)" after the label. Required fields carry no mark. */
  optional?: boolean
  /** Right of the label, such as a character counter. */
  aside?: ReactNode
  hint?: ReactNode
  error?: string
  className?: string
  children: ReactNode
}

/** Label above, hint and error below. The control inside must use the same `id`. */
export function Field({
  id,
  label,
  optional = false,
  aside,
  hint,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="type-small font-bold text-ink-900">
          {label}
          {optional && <span className="font-medium text-ink-500"> (nepovinné)</span>}
        </label>
        {aside}
      </div>
      <div className="mt-2">{children}</div>
      {hint && (
        <p id={`${id}-napoveda`} className="mt-2 type-small text-ink-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-chyba`} className="mt-2 flex items-start gap-1.5 type-small text-error">
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

type CommonProps = Omit<FieldProps, 'children' | 'className'> & { className?: string }

type TextFieldProps = CommonProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className' | 'children'>

export function TextField({
  id,
  label,
  optional,
  aside,
  hint,
  error,
  className,
  ...input
}: TextFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      optional={optional}
      aside={aside}
      hint={hint}
      error={error}
      className={className}
    >
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
        className={fieldClass}
        {...input}
      />
    </Field>
  )
}

type TextAreaFieldProps = CommonProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className' | 'children'>

export function TextAreaField({
  id,
  label,
  optional,
  aside,
  hint,
  error,
  className,
  rows = 5,
  ...textarea
}: TextAreaFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      optional={optional}
      aside={aside}
      hint={hint}
      error={error}
      className={className}
    >
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
        className={cx(fieldClass, 'resize-y')}
        {...textarea}
      />
    </Field>
  )
}

type SelectFieldProps = CommonProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'>

export function SelectField({
  id,
  label,
  optional,
  aside,
  hint,
  error,
  className,
  children,
  ...select
}: SelectFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      optional={optional}
      aside={aside}
      hint={hint}
      error={error}
      className={className}
    >
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
          className={cx(fieldClass, 'appearance-none pr-12')}
          {...select}
        >
          {children}
        </select>
        <ChevronDown
          size={20}
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-500"
        />
      </div>
    </Field>
  )
}

type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> & {
  id: string
  /** Visible label; pass `hideLabel` when the context already names the field. */
  label: string
  hideLabel?: boolean
  className?: string
}

/** The search field: the same field with a Search icon on the left. */
export function SearchField({
  id,
  label,
  hideLabel = false,
  className,
  ...input
}: SearchFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={hideLabel ? 'sr-only' : 'mb-2 block type-small font-bold text-ink-900'}
      >
        {label}
      </label>
      <div className="relative">
        <Search
          size={20}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-500"
        />
        <input id={id} type="search" className={cx(fieldClass, 'pl-12')} {...input} />
      </div>
    </div>
  )
}

type CheckboxFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> & {
  id: string
  label: ReactNode
  hint?: ReactNode
  error?: string
  className?: string
}

/**
 * Checkbox, 24 px, checked brand-600. The native box keeps its own focus and state handling;
 * its default border is above 3:1 on white. The whole label is the touch target.
 */
export function CheckboxField({ id, label, hint, error, className, ...input }: CheckboxFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
          className="size-6 shrink-0 cursor-pointer accent-brand-600"
          {...input}
        />
        <span className="type-body text-ink-900">{label}</span>
      </label>
      {hint && (
        <p id={`${id}-napoveda`} className="ml-9 type-small text-ink-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-chyba`} className="mt-1 ml-9 flex items-start gap-1.5 type-small text-error">
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
