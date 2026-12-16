import type { ReactNode } from 'react'

import { AdminContainer } from '@/components/admin/admin-container'
import { AdminHeader } from '@/components/admin/admin-header'
import { AdminNav } from '@/components/admin/admin-nav'
import { LogoutButton } from '@/components/admin/logout-button'
import { requireEditor } from '@/lib/admin/guard'

const headerLinkClass =
  'flex min-h-11 items-center text-[15px] leading-none font-bold underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-club-green'

/**
 * The editors' admin: session AND `can_edit_content()` required (src/lib/admin/guard.ts).
 * Pages check again, because this layout does not re-render on client navigation.
 */
export default async function PanelLayout({ children }: { children: ReactNode }) {
  const { email } = await requireEditor()

  return (
    <>
      <AdminHeader>
        <AdminNav />
        <div className="flex items-center gap-x-6 md:ml-auto">
          <a href="/" target="_blank" rel="noopener" className={headerLinkClass}>
            Zobrazit web
            <span className="sr-only"> (otevře se v novém okně)</span>
          </a>
          <LogoutButton className={`${headerLinkClass} cursor-pointer`} email={email} />
        </div>
      </AdminHeader>
      <main id="obsah" tabIndex={-1} className="flex-1 pt-8 pb-16 md:pt-12">
        <AdminContainer>{children}</AdminContainer>
      </main>
    </>
  )
}
