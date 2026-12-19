import type { ReactNode } from 'react'

import { AdminContainer } from '@/components/admin/admin-container'
import { AdminBarText, AdminHeader, adminBarLinkClass } from '@/components/admin/admin-header'
import { AdminNav } from '@/components/admin/admin-nav'
import { LogoutButton } from '@/components/admin/logout-button'
import { requireEditor } from '@/lib/admin/guard'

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
          <a href="/" target="_blank" rel="noopener" className={adminBarLinkClass}>
            <AdminBarText active={false}>Zobrazit web</AdminBarText>
            <span className="sr-only"> (otevře se v novém okně)</span>
          </a>
          <LogoutButton className={`${adminBarLinkClass} cursor-pointer`} email={email}>
            <AdminBarText active={false}>Odhlásit</AdminBarText>
          </LogoutButton>
        </div>
      </AdminHeader>
      <main id="obsah" tabIndex={-1} className="flex-1 pt-8 pb-16 md:pt-12">
        <AdminContainer>{children}</AdminContainer>
      </main>
    </>
  )
}
