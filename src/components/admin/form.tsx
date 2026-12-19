import { Check, ChevronDown, CircleAlert } from 'lucide-react'
import type { ReactNode, SelectHTMLAttributes } from 'react'

import { buttonClass } from '@/components/ui/button'
import { fieldClass } from '@/components/ui/field'
import { cx } from '@/lib/cx'

/**
 * Admin form parts on top of the public v2 fields (DESIGN.md v2, 7, Formuláře a pole: „Admin
 * používá stejná pole"). `Field` and `describedBy` come straight from `ui/field`; required fields
 * carry no mark, optional ones say „(nepovinné)".
 */
export { Field, describedBy } from '@/components/ui/field'

/** The v2 field: 48 px, white, radius md, field-line border, 16 px text. */
export const inputClass = fieldClass

/**
 * A select in the v2 field look: no native arrow, ChevronDown in ink-500 on the right (the same
 * control as `SelectField`, for selects the editors wire up themselves).
 */
export function SelectControl({
  className,
  children,
  ...select
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cx(fieldClass, 'appearance-none pr-12', className)} {...select}>
        {children}
      </select>
      <ChevronDown
        size={20}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-500"
      />
    </div>
  )
}

/** The title field of an editor: the same field with 20 px / 700 text. */
export const titleInputClass = cx(fieldClass, 'text-[20px]! font-bold!')

/** The save bar that sticks to the bottom of an editor: card with a sand-200 line on top. */
export const saveBarClass =
  'sticky bottom-0 z-10 -mx-5 mt-10 border-t border-sand-200 bg-card px-5 py-3 md:-mx-8 md:px-8'

/** Colour of the save status next to „Uložit". */
export const statusToneClass: Record<'error' | 'success' | 'muted', string> = {
  error: 'font-medium text-error',
  success: 'font-bold text-brand-600',
  muted: 'text-ink-500',
}

/** Secondary actions inside the forms (upload, remove, retry): the light sm button. */
export const smallButtonClass = buttonClass('light', 'sm')

/** A light sm button that holds only an icon (move up, down, left, right): 44 × 44 px. */
export const iconOnlyButtonClass = buttonClass('light', 'sm', 'w-11 px-0!')

/** Destructive action: error red ring on white, filled on hover. */
export const dangerButtonClass = cx(
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-white px-6 type-button text-error',
  'ring-1 ring-error ring-inset hover:bg-error hover:text-white',
  'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
  'disabled:cursor-not-allowed disabled:bg-sand-100 disabled:text-ink-500 disabled:ring-0',
)

/** Text actions in the admin (Náhled, Podle názvu, Vrátit): the v2 link look, 44 px high. */
export const linkClass = cx(
  'inline-flex min-h-11 items-center rounded-sm type-small font-bold text-brand-600',
  'underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-900',
)

/** A link inside a Notice: keeps the notice's colour, 2 px brand-500 underline. */
export const noticeLinkClass =
  'font-bold underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-900'

type NoticeProps = {
  tone: 'success' | 'error' | 'info'
  children: ReactNode
  className?: string
}

const noticeTones: Record<NoticeProps['tone'], string> = {
  success: 'bg-brand-50 text-brand-700 ring-brand-900/10',
  error: 'bg-error-bg text-error ring-error-line',
  info: 'bg-card text-ink-900 ring-sand-200',
}

/** A message above or in a form: success in light green, errors in the v2 error colours. */
export function Notice({ tone, children, className }: NoticeProps) {
  const Icon = tone === 'success' ? Check : tone === 'error' ? CircleAlert : null
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'flex items-start gap-3 rounded-lg px-4 py-3 type-small ring-1 ring-inset',
        noticeTones[tone],
        className,
      )}
    >
      {Icon && <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0" />}
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/** Section heading inside the editor's columns: an eyebrow over a sand-200 line. */
export function PanelHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="border-b border-sand-200 pb-3 type-eyebrow text-brand-600">
      {children}
    </h2>
  )
}
