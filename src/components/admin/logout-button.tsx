'use client'

import { UNSAVED_MESSAGE, hasUnsavedChanges } from '@/components/admin/use-unsaved-changes'
import { signOut } from '@/lib/admin/auth-actions'

/** "Odhlásit" in the admin header. Asks first when the editor has unsaved changes. */
export function LogoutButton({ className, email }: { className: string; email: string | null }) {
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
        Odhlásit
      </button>
    </form>
  )
}
