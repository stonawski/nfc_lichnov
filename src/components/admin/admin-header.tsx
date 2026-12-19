import Link from 'next/link'
import type { ReactNode } from 'react'

import { AdminContainer } from '@/components/admin/admin-container'
import { Crest } from '@/components/ui/crest'
import { club } from '@/config/club'
import { ADMIN_HOME } from '@/lib/admin/paths'
import { cx } from '@/lib/cx'

/**
 * A link or button on the dark admin bar: 14 px / 600 in on-dark-muted, white on hover. Pair it
 * with `AdminBarText` for the line under the text.
 */
export const adminBarLinkClass = cx(
  'group flex min-h-11 items-center type-nav text-on-dark-muted hover:text-white',
  'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
)

/**
 * The text of a bar item with the 2 px mint line under it, which grows from the left on hover and
 * focus and stays for the active section: the v2 header pattern (DESIGN.md v2, 7, Header) in the
 * colours for dark surfaces.
 */
export function AdminBarText({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cx(
        'relative after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-mint',
        'motion-safe:after:transition-transform motion-safe:after:duration-200 motion-safe:after:ease-out',
        active
          ? 'text-white after:scale-x-100'
          : 'after:scale-x-0 group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100',
      )}
    >
      {children}
    </span>
  )
}

/**
 * Admin header: a brand-900 bar with a 4 px brand-500 stripe on top, so the admin never looks
 * like the public site. The crest sits in its white circle (DESIGN.md v2, 4), next to
 * „Administrace" and whatever the layout puts beside it. Focus outlines are white on the bar.
 */
export function AdminHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-t-4 border-brand-500 bg-brand-900 text-white [&_:focus-visible]:outline-white">
      <AdminContainer className="flex flex-wrap items-center gap-x-10 gap-y-1 py-3">
        <Link
          href={ADMIN_HOME}
          className="flex min-h-11 shrink-0 items-center gap-3 rounded-full pr-2"
        >
          <Crest name={club.shortName} src="/brand/logo.svg" className="size-10" eager />
          <span className="type-subtitle leading-none">Administrace</span>
        </Link>
        {children}
      </AdminContainer>
    </header>
  )
}
