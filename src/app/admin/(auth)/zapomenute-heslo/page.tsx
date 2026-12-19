import type { Metadata } from 'next'

import { ForgotPasswordForm } from '@/components/admin/auth-forms'
import { Notice } from '@/components/admin/form'
import { firstParam } from '@/lib/news-view'

export const metadata: Metadata = { title: 'Zapomenuté heslo' }

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<'/admin/zapomenute-heslo'>) {
  const expired = firstParam((await searchParams).stav) === 'odkaz'

  return (
    <>
      <h1 className="type-h3 text-brand-900">Zapomenuté heslo</h1>
      <p className="mt-2 type-small text-ink-500">
        Zadejte e-mail, kterým se přihlašujete. Pošleme na něj odkaz pro nastavení nového hesla.
      </p>
      {expired && (
        <Notice tone="error" className="mt-6">
          Odkaz z e-mailu je neplatný nebo vypršel. Požádejte o nový a otevřete ho ve stejném
          prohlížeči.
        </Notice>
      )}
      <ForgotPasswordForm />
    </>
  )
}
