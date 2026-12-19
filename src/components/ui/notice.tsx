import { Check, CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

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

/**
 * A message above or in a form (DESIGN.md v2, 7, Admin, Zprávy; the public forms use it too):
 * radius lg, success brand-50 / brand-700 with Check, error error-bg / error with CircleAlert,
 * info card with a sand-200 ring. Errors are announced as alerts.
 */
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
