'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n/provider'
import { isSupabaseConfigured } from '@/lib/env'

type GoogleSignInButtonProps = {
  next?: string
  onError?: (message: string) => void
  label?: string
}

export function GoogleSignInButton({ next = '/profile', onError, label }: GoogleSignInButtonProps) {
  const { t } = useI18n()
  const [loading, setLoading] = useState(false)

  async function handleGoogleSignIn() {
    if (loading) return

    if (!isSupabaseConfigured) {
      onError?.(t('login.error.env'))
      return
    }

    setLoading(true)
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()

      const targetNext = next.startsWith('/') ? next : '/profile'
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(targetNext)}`

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      })

      if (error) {
        console.error('[Google OAuth] Error:', error)
        const msg = error.message.toLowerCase()
        if (msg.includes('provider') || msg.includes('disabled') || msg.includes('not supported') || msg.includes('not enabled')) {
          onError?.('Google Sign-In is being activated in Supabase. You can also sign in directly using email or mobile.')
        } else {
          onError?.(error.message || t('auth.google.error'))
        }
        setLoading(false)
      } else if (data?.url) {
        // Redirect will happen automatically via window.location
        window.location.href = data.url
      }
    } catch (err) {
      console.error('[Google OAuth] Unexpected failure:', err)
      onError?.(t('auth.google.error'))
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      id="google-signin-btn"
      onClick={handleGoogleSignIn}
      disabled={loading}
      className="group relative flex w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 shadow-sm transition-all hover:bg-stone-50 hover:border-stone-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" aria-hidden />
          <span>{t('auth.google.signingIn')}</span>
        </>
      ) : (
        <>
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.94 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>{label ?? t('auth.google.continue')}</span>
        </>
      )}
    </button>
  )
}
