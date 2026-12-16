import 'server-only'

import { redirect } from 'next/navigation'
import { cache } from 'react'

import { type AccessDecision, decideAccess, isTransientAuthError } from '@/lib/admin/access'
import { loginUrl } from '@/lib/admin/paths'
import { createAuthClient } from '@/lib/supabase/server'

export type AuthClient = Awaited<ReturnType<typeof createAuthClient>>

type Access = {
  decision: AccessDecision
  supabase: AuthClient
  userId: string | null
  email: string | null
}

/**
 * The visitor's access to the admin, once per request. `getUser()` asks the auth server, so a
 * forged or revoked token never passes; `can_edit_content()` then runs as that user.
 */
export const getAccess = cache(async (): Promise<Access> => {
  const supabase = await createAuthClient()
  const { data, error } = await supabase.auth.getUser()
  const user = error ? null : data.user

  if (!user) {
    const sessionUnknown = isTransientAuthError(error)
    if (sessionUnknown) console.error('Admin session check failed', error)
    return {
      decision: decideAccess({ userId: null, sessionUnknown, canEdit: null, checkFailed: false }),
      supabase,
      userId: null,
      email: null,
    }
  }

  const { data: canEdit, error: rpcError } = await supabase.rpc('can_edit_content')
  if (rpcError) console.error('can_edit_content failed', rpcError)

  return {
    decision: decideAccess({ userId: user.id, canEdit, checkFailed: Boolean(rpcError) }),
    supabase,
    userId: user.id,
    email: user.email ?? null,
  }
})

export type Editor = { supabase: AuthClient; userId: string; email: string | null }

/**
 * Guard for admin layouts and pages: the editor's session and client, or a redirect to the
 * login page (with `returnTo` remembered). A failed permission check throws, so the admin's
 * error page offers a retry instead of letting anyone in.
 *
 * Layouts do not re-render on client navigation, so every page calls this too.
 */
export async function requireEditor(returnTo?: string): Promise<Editor> {
  const access = await getAccess()
  switch (access.decision) {
    case 'editor':
      return { supabase: access.supabase, userId: access.userId!, email: access.email }
    case 'signed-out':
      redirect(loginUrl(returnTo))
    case 'forbidden':
      redirect(loginUrl(returnTo, 'opravneni'))
    case 'error':
      throw new Error('Oprávnění se nepodařilo ověřit.')
  }
}

export const SESSION_LOST =
  'Přihlášení vypršelo nebo účet nemá oprávnění. Přihlaste se znovu v novém panelu a akci opakujte.'

/**
 * Guard for server actions. They are reachable by a plain POST, so each one checks again. No
 * redirect: the form keeps the editor's unsaved work and shows `SESSION_LOST` instead.
 */
export async function editorForAction(): Promise<Editor | null> {
  const access = await getAccess()
  if (access.decision !== 'editor') return null
  return { supabase: access.supabase, userId: access.userId!, email: access.email }
}
