'use client'

import type { ReactNode } from 'react'

import { UNSAVED_MESSAGE, hasUnsavedChanges } from '@/components/admin/use-unsaved-changes'
import { signOut } from '@/lib/admin/auth-actions'

type LogoutButtonProps = {
  className: string
  email: string | null
  /** The label, „Odhlásit" by default. */
  children?: ReactNode
}

/** "Odhlásit" in the admin header. Asks first when the editor has unsaved changes. */
export function LogoutButton({ className, email, children = 'Odhlásit' }: LogoutButtonProps) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        title={email ? `Účet ${email}` : undefined}
        className={className}
        onClick={(event) => {
          if (hasUnsavedChanges() && !window.confirm(UNSAVED_MESSAGE)) event.preventDefault()
        }}
      >
        {children}
      </button>
    </form>
  )
}
