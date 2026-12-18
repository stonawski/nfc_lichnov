'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { decideAccess } from '@/lib/admin/access'
import { PASSWORD_MIN_LENGTH, authErrorMessage } from '@/lib/admin/auth-errors'
import {
  ADMIN_HOME,
  AUTH_CALLBACK_PATH,
  RETURN_PARAM,
  loginUrl,
  safeReturnPath,
} from '@/lib/admin/paths'
import { SITE_URL } from '@/lib/site-url'
import { createAuthClient } from '@/lib/supabase/server'

function text(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

export type SignInState = { error: string | null; email: string }

/** E-mail and password sign-in. Accounts without `can_edit_content()` are signed out again. */
export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const email = text(formData, 'email').trim()
  const password = text(formData, 'password')
  const returnTo = safeReturnPath(text(formData, RETURN_PARAM))

  if (!email || !password) return { error: 'Vyplňte e-mail i heslo.', email }

  const supabase = await createAuthClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: authErrorMessage(error, 'sign-in'), email }

  const { data: canEdit, error: rpcError } = await supabase.rpc('can_edit_content')
  if (rpcError) console.error('can_edit_content failed after sign-in', rpcError)
  const decision = decideAccess({ userId: 'signed-in', canEdit, checkFailed: Boolean(rpcError) })

  if (decision !== 'editor') {
    await supabase.auth.signOut({ scope: 'local' })
    return {
      error:
        decision === 'error'
          ? 'Oprávnění se nepodařilo ověřit. Zkuste to znovu.'
          : 'Tento účet nemá oprávnění upravovat obsah webu.',
      email,
    }
  }

  redirect(returnTo)
}

/** Ends this browser's session (other devices stay signed in). */
export async function signOut(): Promise<void> {
  const supabase = await createAuthClient()
  await supabase.auth.signOut({ scope: 'local' })
  redirect(loginUrl(null, 'odhlaseno'))
}

export type ResetState = { error: string | null; sent: boolean; email: string }

/**
 * Origin for links in e-mails: the origin of this request (localhost, a preview or the live
 * domain), else NEXT_PUBLIC_SITE_URL. Supabase only redirects to URLs on its allow list and
 * falls back to its Site URL otherwise.
 */
async function requestOrigin(): Promise<string> {
  const origin = (await headers()).get('origin')
  if (origin && /^https?:\/\/[^/]+$/.test(origin)) return origin
  return SITE_URL.origin
}

/**
 * Sends Supabase's password reset e-mail. The answer is the same whether or not the account
 * exists, so the form does not reveal which e-mails have accounts.
 */
export async function requestPasswordReset(
  _previous: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const email = text(formData, 'email').trim()
  if (!email || !email.includes('@')) {
    return { error: 'Zadejte e-mail, kterým se přihlašujete.', sent: false, email }
  }

  const supabase = await createAuthClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await requestOrigin()}${AUTH_CALLBACK_PATH}`,
  })
  if (error) {
    console.error('Password reset e-mail failed', error)
    return { error: authErrorMessage(error, 'reset'), sent: false, email }
  }
  return { error: null, sent: true, email }
}

export type NewPasswordState = { error: string | null }

/** Sets a new password for the signed-in user (after the reset link, or any editor). */
export async function updatePassword(
  _previous: NewPasswordState,
  formData: FormData,
): Promise<NewPasswordState> {
  const password = text(formData, 'password')
  const confirmation = text(formData, 'confirmation')

  if (password.length < PASSWORD_MIN_LENGTH) {
    return { error: `Heslo musí mít aspoň ${PASSWORD_MIN_LENGTH} znaků.` }
  }
  if (password !== confirmation) return { error: 'Hesla se neshodují.' }

  const supabase = await createAuthClient()
  const { data, error: userError } = await supabase.auth.getUser()
  if (userError || !data.user) {
    return { error: 'Odkaz pro změnu hesla vypršel. Požádejte o nový.' }
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: authErrorMessage(error, 'update-password') }

  redirect(`${ADMIN_HOME}?heslo=zmeneno`)
}
