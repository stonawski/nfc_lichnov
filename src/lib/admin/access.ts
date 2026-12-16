/**
 * Who may use the admin. Same model as the previous admin: a Supabase Auth session AND
 * `can_edit_content()` returning true. The database enforces the same function in its RLS
 * write policies and in the R2 Edge Functions, so this check guards the UI; it is not the only
 * barrier.
 */

export type AccessDecision =
  /** Signed in and allowed to edit. */
  | 'editor'
  /** No valid session. */
  | 'signed-out'
  /** Signed in, but `can_edit_content()` is not true. */
  | 'forbidden'
  /** The permission check itself failed (network, database). Fail closed. */
  | 'error'

type AccessInput = {
  /** Id of the user the auth server confirmed, or null without a valid session. */
  userId: string | null
  /** The auth server could not be reached, so whether a session exists is unknown. */
  sessionUnknown?: boolean
  /** Result of `can_edit_content()`; anything but `true` means no. */
  canEdit: unknown
  /** The RPC returned an error. */
  checkFailed: boolean
}

export function decideAccess({
  userId,
  sessionUnknown = false,
  canEdit,
  checkFailed,
}: AccessInput): AccessDecision {
  if (!userId) return sessionUnknown ? 'error' : 'signed-out'
  if (checkFailed) return 'error'
  return canEdit === true ? 'editor' : 'forbidden'
}

/**
 * Whether an auth error means "the server was not reached" rather than "no valid session":
 * supabase-js reports network failures as `AuthRetryableFetchError`, and 5xx answers are the
 * server's fault, not the session's.
 */
export function isTransientAuthError(
  error: { name?: string | null; status?: number | null } | null,
): boolean {
  if (!error) return false
  if (error.name === 'AuthRetryableFetchError') return true
  return typeof error.status === 'number' && (error.status === 0 || error.status >= 500)
}
