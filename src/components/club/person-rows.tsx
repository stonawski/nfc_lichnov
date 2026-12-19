import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

export type PersonRow = { role: string; value: ReactNode }

/**
 * Add to a link that is a row's whole value (e-mail, phone): a 44 px tall target, the extra height
 * taken from the row's padding with negative margins so the rows keep their rhythm, and a long
 * address breaks anywhere instead of widening the page at 320 px.
 */
export const personRowLinkClass = 'inline-flex min-h-11 -my-3 items-center [overflow-wrap:anywhere]'

/**
 * Rows of a role and a name or value (DESIGN.md v2, 7, Klubové stránky, PersonRow): the role as an
 * eyebrow in a 160 px column (above the value below 640 px), the value 16 px / 800, a line between
 * rows. On dark: on-dark-muted roles, white values, white /10 lines.
 */
export function PersonRows({
  rows,
  onDark = false,
  className,
}: {
  rows: readonly PersonRow[]
  onDark?: boolean
  className?: string
}) {
  return (
    <dl className={className}>
      {rows.map((row) => (
        <div
          key={row.role}
          className={cx(
            'grid gap-1 border-b py-4 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6',
            onDark ? 'border-white/10' : 'border-sand-200',
          )}
        >
          <dt
            className={cx('type-eyebrow sm:pt-0.5', onDark ? 'text-on-dark-muted' : 'text-ink-500')}
          >
            {row.role}
          </dt>
          <dd
            className={cx(
              'text-[16px] leading-snug font-extrabold break-words tabular-nums',
              onDark ? 'text-white' : 'text-brand-900',
            )}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
