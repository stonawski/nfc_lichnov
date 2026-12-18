import type { EmailOtpType } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'

import { FORGOT_PASSWORD_PATH, NEW_PASSWORD_PATH } from '@/lib/admin/paths'
import { createAuthClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/**
 * Landing URL of the password reset e-mail (`redirectTo` of `resetPasswordForEmail`).
 *
 * Supabase's default e-mail link verifies the token and redirects here with `?code=` (PKCE):
 * exchanging it needs the code verifier cookie set when the reset was requested, so the link
 * works in the browser that asked for it. A template that links here directly with
 * `?token_hash=&type=recovery` works too. Either way the session cookies are set on the
 * redirect to the new password form; a failure goes back to the reset form with a notice.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null

  let verified = false
  if (!searchParams.has('error')) {
    const supabase = await createAuthClient()
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (error) console.error('Password reset code exchange failed', error)
      verified = !error
    } else if (tokenHash && type === 'recovery') {
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      if (error) console.error('Password reset token verification failed', error)
      verified = !error
    }
  }

  const target = verified ? NEW_PASSWORD_PATH : `${FORGOT_PASSWORD_PATH}?stav=odkaz`
  return NextResponse.redirect(new URL(target, request.url))
}
