import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

/**
 * Navigation label with the club green underline under the text when active (DESIGN.md
 * section 6, Header). Inside a `group` link, hover shows a faint paper underline instead.
 */
export function NavLabel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cx(
        'relative after:absolute after:inset-x-0 after:-bottom-1.5 after:h-[3px]',
        active ? 'after:bg-club-green' : 'group-hover:after:bg-paper/40',
      )}
    >
      {children}
    </span>
  )
}
