/**
 * What a form's server action returns to the browser. Shared by the server actions and the client
 * forms, so it holds no secrets and no server imports. The forms submit through `onSubmit`, so
 * React never resets them and the typed values stay in the fields after an error.
 *
 * - idle: nothing sent yet.
 * - invalid: some fields need fixing, `errors` says which.
 * - sent: the club got the e-mail (a honeypot hit looks the same, so bots learn nothing).
 * - unavailable: sending is not configured (env missing); the form shows the club e-mail.
 * - failed: the mail service refused or did not answer.
 * - blocked: sent too fast or without our script, which only a bot does.
 * - limited: too many sends from one address in a short time.
 */
export type FormStatus =
  'idle' | 'invalid' | 'sent' | 'unavailable' | 'failed' | 'blocked' | 'limited'

export type FormState<F extends string> = {
  status: FormStatus
  errors: Partial<Record<F, string>>
}

export function initialFormState<F extends string>(): FormState<F> {
  return { status: 'idle', errors: {} }
}
