/**
 * Czech messages for Supabase Auth errors. Supabase answers in English with a machine `code`
 * (https://supabase.com/docs/guides/auth/debugging/error-codes); the forms show these instead.
 */

/** Minimum password length the forms ask for. Supabase may require more; its answer is shown then. */
export const PASSWORD_MIN_LENGTH = 8

type AuthErrorLike = {
  code?: string | null
  status?: number | null
  name?: string | null
}

export type AuthAction = 'sign-in' | 'reset' | 'update-password' | 'callback'

const NETWORK =
  'Nepodařilo se spojit s přihlašovacím serverem. Zkontrolujte připojení a zkuste to znovu.'
const RATE_LIMIT = 'Příliš mnoho pokusů. Počkejte chvíli a zkuste to znovu.'

const FALLBACK: Record<AuthAction, string> = {
  'sign-in': 'Přihlášení se nepodařilo. Zkuste to znovu.',
  reset: 'E-mail pro obnovu hesla se nepodařilo odeslat. Zkuste to znovu.',
  'update-password': 'Heslo se nepodařilo změnit. Zkuste to znovu.',
  callback: 'Odkaz je neplatný nebo vypršel. Požádejte o nový.',
}

const BY_CODE: Record<string, string> = {
  invalid_credentials: 'Nesprávný e-mail nebo heslo.',
  email_not_confirmed: 'E-mail účtu ještě není potvrzený. Otevřete odkaz z potvrzovacího e-mailu.',
  user_banned: 'Tento účet je zablokovaný.',
  user_not_found: 'Nesprávný e-mail nebo heslo.',
  email_address_invalid: 'Zadejte platnou e-mailovou adresu.',
  weak_password: 'Heslo je příliš slabé. Použijte delší heslo s písmeny i číslicemi.',
  same_password: 'Nové heslo musí být jiné než současné.',
  reauthentication_needed: 'Z bezpečnostních důvodů se nejdřív znovu přihlaste a pak heslo změňte.',
  session_not_found: 'Přihlášení vypršelo. Požádejte o nový odkaz pro obnovu hesla.',
  session_expired: 'Přihlášení vypršelo. Požádejte o nový odkaz pro obnovu hesla.',
  otp_expired: 'Odkaz vypršel. Požádejte o nový.',
  flow_state_expired: 'Odkaz vypršel. Požádejte o nový.',
  flow_state_not_found:
    'Odkaz se nepodařilo ověřit. Otevřete ho ve stejném prohlížeči, ve kterém jste o něj požádali.',
  bad_code_verifier:
    'Odkaz se nepodařilo ověřit. Otevřete ho ve stejném prohlížeči, ve kterém jste o něj požádali.',
  over_request_rate_limit: RATE_LIMIT,
  over_email_send_rate_limit: 'Příliš mnoho e-mailů za krátkou dobu. Zkuste to za hodinu.',
}

export function authErrorMessage(error: AuthErrorLike | null | undefined, action: AuthAction) {
  if (!error) return FALLBACK[action]
  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code]
  if (error.status === 429) return RATE_LIMIT
  // supabase-js: the request never reached the auth server.
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return NETWORK
  // Older auth servers answer a wrong password with 400 and no code.
  if (action === 'sign-in' && error.status === 400) return BY_CODE.invalid_credentials
  return FALLBACK[action]
}
