import { NextResponse } from 'next/server'
import { cookies, headers } from 'next/headers'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { env, isSupabaseConfigured } from '@/lib/env'
import { POST_AUTH_COOKIE } from '@/lib/auth/origin'
import type { Database } from '@/lib/supabase/database.types'

export const dynamic = 'force-dynamic'

type PendingCookie = { name: string; value: string; options: CookieOptions }

/**
 * The origin the BROWSER actually used.
 *
 * `request.url` is built from the address the server is bound to, so with
 * `next dev -H 0.0.0.0` it reads http://0.0.0.0:3000 even when the visitor is
 * on http://localhost:3000. Redirecting there would cross origins and drop the
 * session cookies we just set, bouncing the member back to /login. Behind a
 * proxy (Vercel) the forwarded headers carry the public host.
 */
function browserOrigin(fallback: string): string {
  const h = headers()
  const host = h.get('x-forwarded-host') ?? h.get('host')
  if (!host) return fallback
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

/**
 * OAuth & email-verification exchange callback.
 *
 * Handles redirects from Google OAuth (and any other OAuth provider) as well
 * as email token confirmation codes.
 *
 * Cookie handling matters here. `exchangeCodeForSession` writes the session
 * cookies, but cookies written through `cookies().set()` are NOT attached to a
 * redirect response that the handler builds itself, so the browser would land
 * on /profile with no session and get bounced straight back to /login. We
 * therefore buffer every cookie write and replay it onto the redirect response
 * we actually return.
 */
export async function GET(request: Request) {
  const { searchParams, origin: requestOrigin } = new URL(request.url)
  const origin = browserOrigin(requestOrigin)
  const code = searchParams.get('code')
  const authError = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')
  // Supabase only appends `code` to the redirect URL it was given, so a flow
  // that needs a particular destination (password recovery) leaves it in a
  // short-lived cookie instead of the query string.
  const postAuthCookie = cookies().get(POST_AUTH_COOKIE)?.value ?? ''
  const nextParam = searchParams.get('next') ?? (postAuthCookie.startsWith('/') ? postAuthCookie : '/profile')
  // Must be a path on THIS site: "//evil.com" and "/\\evil.com" are starts of
  // an absolute URL to somewhere else, not local paths.
  const isLocalPath =
    nextParam.startsWith('/') && !nextParam.startsWith('//') && !nextParam.startsWith('/\\')
  const next = isLocalPath ? nextParam : '/profile'

  if (authError) {
    console.warn('[oauth-callback] OAuth provider error:', authError, errorDescription)
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(errorDescription || authError)}`
    )
  }

  if (!code && postAuthCookie) {
    // Not every Supabase project emails a PKCE link. The older shapes put the
    // tokens in the fragment (#access_token=…) or pass ?token_hash=…, and
    // neither can be exchanged here: the fragment never reaches the server.
    // Hand both to the destination page, which knows how to consume them — a
    // 302 to a fragment-less URL carries the original fragment across.
    const tokenHash = searchParams.get('token_hash')
    const type = searchParams.get('type')
    const passthrough = new URLSearchParams()
    if (tokenHash) passthrough.set('token_hash', tokenHash)
    if (type) passthrough.set('type', type)
    const query = passthrough.toString()
    const response = NextResponse.redirect(`${origin}${next}${query ? `?${query}` : ''}`)
    response.cookies.set({ name: POST_AUTH_COOKIE, value: '', path: '/', maxAge: 0 })
    return response
  }

  if (!code || !isSupabaseConfigured) {
    return NextResponse.redirect(`${origin}/login?error=oauth`)
  }

  const cookieStore = cookies()
  const pending: PendingCookie[] = []

  const supabase = createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
      set(name: string, value: string, options: CookieOptions) {
        pending.push({ name, value, options })
      },
      remove(name: string, options: CookieOptions) {
        pending.push({ name, value: '', options })
      },
    },
  })

  /** Redirect with the buffered session cookies attached. */
  const redirectWithSession = (to: string) => {
    const response = NextResponse.redirect(`${origin}${to}`)
    for (const { name, value, options } of pending) {
      response.cookies.set({ name, value, ...options })
    }
    // One-shot: the destination must not survive into the next sign-in.
    if (postAuthCookie) response.cookies.set({ name: POST_AUTH_COOKIE, value: '', path: '/', maxAge: 0 })
    return response
  }

  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error || !data?.user) {
      if (error) console.error('[oauth-callback] exchangeCodeForSession error:', error.message)
      return NextResponse.redirect(`${origin}/login?error=oauth`)
    }

    // Ensure a profile row exists (self-healing for OAuth users).
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', data.user.id)
      .maybeSingle()

    if (!profile) {
      const fullName =
        data.user.user_metadata?.full_name ||
        data.user.user_metadata?.name ||
        'Mali Vivah Member'

      const { error: insertError } = await supabase.from('profiles').insert({
        id: data.user.id,
        email: (data.user.email ?? '').toLowerCase(),
        full_name: String(fullName).slice(0, 80),
        for_whom: 'self',
        email_verified: true,
      })
      if (insertError) {
        // Never strand a signed-in member on an error page: the profile row is
        // also created lazily elsewhere, so log and continue.
        console.warn('[oauth-callback] profile insert skipped:', insertError.message)
      }
    }

    try {
      await supabase.rpc('record_login')
    } catch (auditErr) {
      console.warn('[oauth-callback] record_login skipped:', auditErr)
    }

    return redirectWithSession(next)
  } catch (err) {
    console.error('[oauth-callback] Error exchanging code for session:', err)
    return NextResponse.redirect(`${origin}/login?error=oauth`)
  }
}
