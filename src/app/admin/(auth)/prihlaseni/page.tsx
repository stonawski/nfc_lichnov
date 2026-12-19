import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { LoginForm } from '@/components/admin/auth-forms'
import { Notice } from '@/components/admin/form'
import { getAccess } from '@/lib/admin/guard'
import { RETURN_PARAM, safeReturnPath } from '@/lib/admin/paths'
import { firstParam } from '@/lib/news-view'

export const metadata: Metadata = { title: 'Přihlášení' }

const notices: Record<string, { tone: 'info' | 'error'; text: string }> = {
  opravneni: {
    tone: 'error',
    text: 'Přihlášený účet nemá oprávnění upravovat obsah webu. Přihlaste se jiným účtem.',
  },
  odhlaseno: { tone: 'info', text: 'Byli jste odhlášeni.' },
}

export default async function LoginPage({ searchParams }: PageProps<'/admin/prihlaseni'>) {
  const params = await searchParams
  const returnTo = safeReturnPath(firstParam(params[RETURN_PARAM]))

  // A signed-in editor has nothing to do here.
  if ((await getAccess()).decision === 'editor') redirect(returnTo)

  const notice = notices[firstParam(params.stav) ?? '']

  return (
    <>
      <h1 className="type-h3 text-brand-900">Přihlášení</h1>
      <p className="mt-2 type-small text-ink-500">Správa obsahu webu NFC Lichnov.</p>
      {notice && (
        <Notice tone={notice.tone} className="mt-6">
          {notice.text}
        </Notice>
      )}
      <LoginForm returnTo={returnTo} />
    </>
  )
}
