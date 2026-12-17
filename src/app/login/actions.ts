'use server'

/**
 * Mobile-number sign-in for the login form.
 *
 * Supabase passwords live on the email address, so "log in with my mobile"
 * means: resolve the account behind the UNIQUE profiles.mobile with the
 * service role (a signed-out browser could never read another member's row),
 * then perform the password sign-in server-side so the stored email is never
 * handed to the browser to type back in. Unknown numbers and wrong passwords
 * return the SAME generic failure, so this cannot be used to enumerate which
 * mobile numbers have accounts.
 */
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/env'
import { parseIdentifier } from '@/lib/auth/login-schema'
import { POST_AUTH_COOKIE, publicOrigin } from '@/lib/auth/origin'

export type MobileSignInResult = { ok: true } | { ok: false; error: 'invalid' | 'unavailable' }

export async function signInWithMobile(
  mobileDigits: string,
  password: string
): Promise<MobileSignInResult> {
  if (!isSupabaseConfigured || !password) return { ok: false, error: 'unavailable' }
  if (!/^[6-9]\d{9}$/.test(mobileDigits)) return { ok: false, error: 'invalid' }

  try {
    const admin = createAdminClient()
    // Depending on the write path the number is stored raw ("7412589630") or
    // with the form's spacing ("74125 89630") — accept both.
    const formatted = `${mobileDigits.slice(0, 5)} ${mobileDigits.slice(5)}`
    const { data: member } = await admin
      .from('profiles')
      .select('email')
      .in('mobile', [mobileDigits, formatted])
      .maybeSingle()
    if (!member?.email) return { ok: false, error: 'invalid' }

    const supabase = createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: member.email,
      password,
    })
    if (error || !data.user) return { ok: false, error: 'invalid' }

    // Audit the login (last_login_at / login_count / login_history row).
    // Non-fatal: a logging failure must never block a successful sign-in.
    await supabase.rpc('record_login').then(() => undefined, () => undefined)

    // Deliberately returns nothing else: the account's stored email is never
    // handed to the browser. "Remember me" keeps the mobile the member typed.
    return { ok: true }
  } catch {
    return { ok: false, error: 'unavailable' }
  }
}


export type ResetRequestResult =
  | { ok: true }
  | { ok: false; error: 'invalid' | 'unavailable' | 'rate_limited' }

/**
 * "Forgot password?" — send a recovery link.
 *
 * Accepts the SAME identifier the sign-in field takes: an email ID or a
 * registered mobile number. A mobile is resolved to its account email with the
 * service role, exactly as `signInWithMobile` does, so the stored address is
 * never handed to the browser.
 *
 * An unknown email or mobile returns `ok: true` and sends nothing. Anything
 * else would turn this endpoint into a way to ask "does this person have an
 * account here?" — on a matrimonial site that is a real disclosure.
 *
 * The link lands on /auth/callback (the origin already allow-listed for Google
 * sign-in); the destination rides along in a short-lived cookie, and the code
 * is exchanged server-side there before the member reaches /reset-password.
 */
export async function requestPasswordReset(identifier: string): Promise<ResetRequestResult> {
  if (!isSupabaseConfigured) return { ok: false, error: 'unavailable' }

  const credential = parseIdentifier(identifier)
  if (!credential) return { ok: false, error: 'invalid' }

  try {
    let email: string | null = credential.kind === 'email' ? credential.value : null

    if (credential.kind === 'mobile') {
      const admin = createAdminClient()
      // Stored raw ("7412589630") or with the form's spacing ("74125 89630").
      const formatted = `${credential.value.slice(0, 5)} ${credential.value.slice(5)}`
      const { data: member } = await admin
        .from('profiles')
        .select('email')
        .in('mobile', [credential.value, formatted])
        .maybeSingle()
      // Silence on an unknown number: same answer as a known one.
      if (!member?.email) return { ok: true }
      email = member.email
    }

    if (!email) return { ok: true }

    // Set BEFORE the request: resetPasswordForEmail writes the PKCE verifier
    // cookie, and both cookies must reach the browser on the same response.
    cookies().set({
      name: POST_AUTH_COOKIE,
      value: '/reset-password',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60,
    })

    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${publicOrigin()}/auth/callback`,
    })

    if (error) {
      const code = (error as { code?: string }).code ?? ''
      if (code === 'over_email_send_rate_limit' || error.status === 429) {
        return { ok: false, error: 'rate_limited' }
      }
      // An address with no account answers with an error on some projects;
      // that must not become an existence oracle either.
      console.warn('[reset] resetPasswordForEmail:', error.message)
      return { ok: true }
    }

    // Audit trail (service role only, metadata is scrubbed of contact keys).
    try {
      const admin = createAdminClient()
      const { data: member } = await admin
        .from('profiles')
        .select('id')
        .eq('email', email.toLowerCase())
        .maybeSingle()
      if (member?.id) {
        await admin.rpc('log_activity', {
          p_user_id: member.id,
          p_event: 'password_reset_requested',
          p_metadata: { via: credential.kind },
        })
      }
    } catch (auditError) {
      console.warn('[reset] audit skipped:', auditError)
    }

    return { ok: true }
  } catch (err) {
    console.error('[reset] requestPasswordReset failed:', err)
    return { ok: false, error: 'unavailable' }
  }
}
