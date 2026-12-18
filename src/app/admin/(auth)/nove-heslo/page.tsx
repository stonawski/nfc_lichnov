import type { Metadata } from 'next'
import Link from 'next/link'

import { NewPasswordForm } from '@/components/admin/auth-forms'
import { Notice } from '@/components/admin/form'
import { getAccess } from '@/lib/admin/guard'
import { FORGOT_PASSWORD_PATH } from '@/lib/admin/paths'

export const metadata: Metadata = { title: 'Nové heslo' }

/**
 * New password for the signed-in user: after the reset link (src/app/admin/overeni) the
 * visitor has a short recovery session. Any signed-in account may change its own password.
 */
export default async function NewPasswordPage() {
  const { decision, email } = await getAccess()
  const signedIn = decision !== 'signed-out' && email !== null

  return (
    <>
      <h1 className="text-display-lg text-forest">Nové heslo</h1>
      {signedIn ? (
        <>
          <p className="mt-3 text-small text-ink/80">Účet {email}</p>
          <NewPasswordForm />
        </>
      ) : (
        <>
          <Notice tone="error" className="mt-6">
            Odkaz pro změnu hesla je neplatný nebo vypršel.
          </Notice>
          <Link
            href={FORGOT_PASSWORD_PATH}
            className="mt-6 inline-block text-small font-medium underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current"
          >
            Požádat o nový odkaz
          </Link>
        </>
      )}
    </>
  )
}
