'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { Field, Notice, inputClass } from '@/components/admin/form'
import { Button } from '@/components/button'
import {
  type NewPasswordState,
  type ResetState,
  type SignInState,
  requestPasswordReset,
  signIn,
  updatePassword,
} from '@/lib/admin/auth-actions'
import { PASSWORD_MIN_LENGTH } from '@/lib/admin/auth-errors'
import { FORGOT_PASSWORD_PATH, LOGIN_PATH, RETURN_PARAM } from '@/lib/admin/paths'

const linkClass =
  'text-small font-medium underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current'

const submitClass = 'w-full disabled:cursor-wait disabled:opacity-60'

export function LoginForm({ returnTo }: { returnTo: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {
    error: null,
    email: '',
  })

  return (
    <form action={action} noValidate className="mt-8 flex flex-col gap-5">
      <input type="hidden" name={RETURN_PARAM} value={returnTo} />
      <Field id="email" label="E-mail">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          defaultValue={state.email}
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
      </Field>
      <Field id="password" label="Heslo">
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
      </Field>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Button type="submit" disabled={pending} className={submitClass}>
        {pending ? 'Přihlašuji…' : 'Přihlásit se'}
      </Button>
      <Link href={FORGOT_PASSWORD_PATH} className={`${linkClass} self-start`}>
        Zapomenuté heslo
      </Link>
    </form>
  )
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ResetState, FormData>(requestPasswordReset, {
    error: null,
    sent: false,
    email: '',
  })

  if (state.sent) {
    return (
      <div role="status" className="mt-8">
        <p className="text-display-md text-forest">E-mail je na cestě.</p>
        <p className="mt-3">
          Pokud k adrese {state.email} patří účet, přijde na ni odkaz pro nastavení nového hesla.
          Otevřete ho ve stejném prohlížeči. Odkaz má omezenou platnost.
        </p>
        <Link href={LOGIN_PATH} className={`${linkClass} mt-6 inline-block`}>
          Zpět na přihlášení
        </Link>
      </div>
    )
  }

  return (
    <form action={action} noValidate className="mt-8 flex flex-col gap-5">
      <Field id="email" label="E-mail">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          defaultValue={state.email}
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
      </Field>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Button type="submit" disabled={pending} className={submitClass}>
        {pending ? 'Odesílám…' : 'Poslat odkaz'}
      </Button>
      <Link href={LOGIN_PATH} className={`${linkClass} self-start`}>
        Zpět na přihlášení
      </Link>
    </form>
  )
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<NewPasswordState, FormData>(updatePassword, {
    error: null,
  })

  return (
    <form action={action} noValidate className="mt-8 flex flex-col gap-5">
      <Field id="password" label="Nové heslo" hint={`Aspoň ${PASSWORD_MIN_LENGTH} znaků.`}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          required
          aria-describedby="password-napoveda"
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
      </Field>
      <Field id="confirmation" label="Nové heslo znovu">
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
      </Field>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Button type="submit" disabled={pending} className={submitClass}>
        {pending ? 'Ukládám…' : 'Uložit nové heslo'}
      </Button>
    </form>
  )
}
