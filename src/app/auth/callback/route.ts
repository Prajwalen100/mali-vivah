import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/**
 * OAuth & Email verification exchange callback
 *
 * Handles redirects from Google OAuth (and any other OAuth provider) as well as
 * email token confirmation codes.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const authError = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')
  const nextParam = searchParams.get('next') ?? '/profile'
  const next = nextParam.startsWith('/') ? nextParam : '/profile'

  if (authError) {
    console.warn('[oauth-callback] OAuth provider error:', authError, errorDescription)
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorDescription || authError)}`)
  }

  if (code) {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)

      if (!error && data?.user) {
        // Ensure profile row exists in public.profiles (self-healing for OAuth users)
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

          await supabase.from('profiles').insert({
            id: data.user.id,
            email: (data.user.email ?? '').toLowerCase(),
            full_name: fullName.slice(0, 80),
            for_whom: 'self',
            email_verified: true,
          })
        }

        // Record login audit event
        try {
          await supabase.rpc('record_login')
        } catch (auditErr) {
          console.warn('[oauth-callback] record_login skipped:', auditErr)
        }

        return NextResponse.redirect(`${origin}${next}`)
      } else if (error) {
        console.error('[oauth-callback] exchangeCodeForSession error:', error.message)
      }
    } catch (err) {
      console.error('[oauth-callback] Error exchanging code for session:', err)
    }
  }

  // If code exchange fails or is missing, return to login with error indicator
  return NextResponse.redirect(`${origin}/login?error=oauth`)
}
