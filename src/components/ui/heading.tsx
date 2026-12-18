import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

type TwoToneProps = {
  /** First line: brand-900, white on dark. */
  title: ReactNode
  /** Optional second line as a block under it: brand-500, `on-dark-muted` on dark. */
  accent?: ReactNode
  onDark?: boolean
}

/**
 * Daniel's two-tone heading (DESIGN.md v2, 3): „Fotbal v / Lichnově.". brand-500 is allowed
 * here because H1 and H2 are always at least 30 px. Render it inside the h1 or h2.
 */
export function TwoTone({ title, accent, onDark = false }: TwoToneProps) {
  return (
    <>
      <span className={onDark ? 'text-white' : 'text-brand-900'}>{title}</span>
      {accent && (
        <>
          {/* Keeps a space between the lines for screen readers and copy and paste. */}{' '}
          <span className={cx('block', onDark ? 'text-on-dark-muted' : 'text-brand-500')}>
            {accent}
          </span>
        </>
      )}
    </>
  )
}
