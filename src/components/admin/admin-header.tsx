import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { AdminContainer } from '@/components/admin/admin-container'
import { ADMIN_HOME } from '@/lib/admin/paths'

/**
 * Plain admin header: forest with the 4px club green bar (DESIGN.md section 6, Header), the
 * crest, "Administrace" and whatever the layout puts next to it.
 */
export function AdminHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-t-4 border-club-green bg-forest text-paper">
      <AdminContainer className="flex flex-wrap items-center gap-x-10 gap-y-1 py-2.5">
        <Link href={ADMIN_HOME} className="flex min-h-11 shrink-0 items-center gap-3">
          <Image src="/brand/logo.svg" alt="" width={44} height={44} className="size-11" />
          <span className="text-[19px] leading-none font-bold">Administrace</span>
        </Link>
        {children}
      </AdminContainer>
    </header>
  )
}
