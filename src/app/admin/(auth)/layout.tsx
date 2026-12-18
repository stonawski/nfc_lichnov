import type { ReactNode } from 'react'

import { AdminHeader } from '@/components/admin/admin-header'

/** Sign-in and password pages: the plain admin header and one narrow column. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AdminHeader />
      <main id="obsah" tabIndex={-1} className="flex-1 px-5 pt-12 pb-20 md:pt-20">
        <div className="mx-auto w-full max-w-[420px]">{children}</div>
      </main>
    </>
  )
}
