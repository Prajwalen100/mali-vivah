'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react'
import { useI18n } from '@/lib/i18n/provider'
import { isSupabaseConfigured } from '@/lib/env'
import { newPasswordSchema } from '@/lib/auth/password-schema'
import { recordPasswordChanged } from '@/app/reset-password/actions'

type Stage = 'checking' | 'ready' | 'expired' | 'done'
type FieldErrors = { password?: string; confirm?: string }

/**
 * Set a new password.
 *
 * Reached two ways, and both must work:
 *   1. the recovery email → /auth/callback (server-side code exchange) → here
 *      with a live session already in the cookies;
 *   2. a link that carries its credentials in the URL — `#access_token` from
 *      an implicit-flow or admin-generated link, `?code=` from PKCE, or
 *      `?token_hash=&type=recovery` from the newer email templates.
 *
 * Whatever arrives in the URL is consumed and then scrubbed from the address
 * bar with replaceState, so a recovery token is never left sitting in history
 * or copied out of the location field.
 *
 * A signed-in member who simply visits this page can change their password
 * here too — the session is the authorisation either way.
 */
export function ResetPasswordForm() {
  const { t } = useI18n()
  const router = useRouter()

  const [stage, setStage] = useState<Stage>('checking')
  const [accountEmail, setAccountEmail] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const messageFor = useCallback(
    (code: string) => {
      switch (code) {
        case 'short-password':
        case 'long-password':
        case 'no-digit':
          // Same wording the sign-up form uses, so the rules read identically.
          return t('register.error.password')
        case 'mismatch':
          return t('register.error.confirm')
        case 'confirm-required':
          return t('reset.error.confirmRequired')
        default:
          return t('reset.error.generic')
      }
    },
    [t]
  )

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setStage('expired')
      return
    }

    let active = true

    async function bootstrap() {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()

      const url = new URL(window.location.href)
      const hash = window.location.hash.startsWith('#')
        ? new URLSearchParams(window.location.hash.slice(1))
        : null

      const accessToken = hash?.get('access_token')
      const refreshToken = hash?.get('refresh_token')
      const code = url.searchParams.get('code')
      const tokenHash = url.searchParams.get('token_hash')

      try {
        if (accessToken && refreshToken) {
          await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
        } else if (code) {
          await supabase.auth.exchangeCodeForSession(code)
        } else if (tokenHash) {
          await supabase.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash })
        }
      } catch (error) {
        console.warn('[reset] could not consume the recovery link:', error)
      }

      // Never leave a recovery token in the address bar or in history.
      if (accessToken || code || tokenHash || url.searchParams.get('error')) {
        window.history.replaceState({}, '', url.pathname)
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!active) return
      setAccountEmail(user?.email ?? null)
      setStage(user ? 'ready' : 'expired')
    }

    bootstrap()
    return () => {
      active = false
    }
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const parsed = newPasswordSchema.safeParse({ password, confirm })
    if (!parsed.success) {
      const next: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'confirm') next.confirm = messageFor(issue.message)
        else next.password = messageFor(issue.message)
      }
      setFieldErrors(next)
      return
    }

    setFieldErrors({})
    setSubmitting(true)

    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password })

      if (error) {
        const code = (error as { code?: string }).code ?? ''
        const message = error.message.toLowerCase()
        if (code === 'same_password' || message.includes('should be different')) {
          setFormError(t('reset.error.samePassword'))
        } else if (code === 'weak_password') {
          setFormError(t('register.error.password'))
        } else if (error.status === 401 || code === 'session_not_found') {
          setStage('expired')
        } else if (code === 'over_request_rate_limit' || error.status === 429) {
          setFormError(t('login.error.rateLimited'))
        } else {
          setFormError(t('reset.error.generic'))
        }
        return
      }

      // Audit only — the password itself never passed through our server.
      await recordPasswordChanged()

      setStage('done')
      router.refresh()
      setTimeout(() => router.push('/profile'), 1400)
    } catch {
      setFormError(t('reset.error.generic'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(201,44,75,0.12),_transparent_42%),radial-gradient(circle_at_bottom_right,_rgba(212,160,50,0.16),_transparent_40%)]"
      />

      <div className="container-page relative flex min-h-[calc(100dvh-14rem)] items-center justify-center py-12">
        <div className="card w-full max-w-md px-6 py-8 sm:px-8">
          {stage === 'checking' && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-brand-600" aria-hidden />
              <p className="text-sm text-stone-600">{t('reset.checking')}</p>
            </div>
          )}

          {stage === 'expired' && (
            <div className="text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-700">
                <Lock className="h-6 w-6" aria-hidden />
              </span>
              <h1 className="mt-5 font-display text-2xl font-bold text-stone-900">{t('reset.expired.title')}</h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{t('reset.expired.body')}</p>
              <Link href="/login" className="btn-primary mt-6 w-full justify-center">
                {t('reset.expired.cta')}
              </Link>
            </div>
          )}

          {stage === 'done' && (
            <div className="text-center" role="status">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" aria-hidden />
              </span>
              <h1 className="mt-5 font-display text-2xl font-bold text-stone-900">{t('reset.done.title')}</h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{t('reset.done.body')}</p>
              <Link href="/profile" className="btn-primary mt-6 w-full justify-center">
                {t('reset.done.cta')}
              </Link>
            </div>
          )}

          {stage === 'ready' && (
            <>
              <div className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                  <ShieldCheck className="h-7 w-7" aria-hidden />
                </span>
                <h1 className="mt-5 font-display text-2xl font-bold text-stone-900">{t('reset.title')}</h1>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{t('reset.subtitle')}</p>
                {accountEmail && (
                  <p className="mt-1.5 break-all text-xs font-semibold text-brand-700/90">{accountEmail}</p>
                )}
              </div>

              <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
                <div>
                  <label className="label" htmlFor="reset-password">
                    {t('reset.newPassword')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
                    <input
                      id="reset-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      className="input pl-10 pr-11"
                      placeholder={t('register.password.placeholder')}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? 'reset-password-error' : undefined}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p id="reset-password-error" className="mt-1.5 text-xs text-brand-700">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label className="label" htmlFor="reset-confirm">
                    {t('reset.confirmPassword')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
                    <input
                      id="reset-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      autoComplete="new-password"
                      className="input pl-10"
                      placeholder={t('reset.confirmPlaceholder')}
                      aria-invalid={Boolean(fieldErrors.confirm)}
                      aria-describedby={fieldErrors.confirm ? 'reset-confirm-error' : undefined}
                    />
                  </div>
                  {fieldErrors.confirm && (
                    <p id="reset-confirm-error" className="mt-1.5 text-xs text-brand-700">
                      {fieldErrors.confirm}
                    </p>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-stone-500">{t('reset.rules')}</p>

                {formError && (
                  <p role="alert" className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-800">
                    {formError}
                  </p>
                )}

                <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
                  {submitting ? t('reset.saving') : t('reset.submit')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
