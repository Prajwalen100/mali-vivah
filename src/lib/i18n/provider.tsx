'use client'

import { useRouter } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { defaultLocale, locales, translate, type Locale } from './dictionaries'
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from './cookie'

const STORAGE_KEY = 'mali-vivah:locale'

type I18nValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nValue | null>(null)

function readCookieLocale(): Locale | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))
  const value = match ? decodeURIComponent(match[1]) : null
  return value && (locales as readonly string[]).includes(value) ? (value as Locale) : null
}

function writeCookieLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`
}

/**
 * Client-side locale state.
 *
 * `initialLocale` comes from the cookie on the server, so the first paint
 * already matches the visitor's choice and there is no English flash. Changing
 * the language writes the cookie and refreshes the route tree, which re-renders
 * the server components (legal pages, dashboards) in the new language too.
 */
export function I18nProvider({
  children,
  initialLocale = defaultLocale,
}: {
  children: React.ReactNode
  initialLocale?: Locale
}) {
  const router = useRouter()
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  // Migrate visitors who chose a language before the cookie existed.
  useEffect(() => {
    if (readCookieLocale()) return
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored && (locales as readonly string[]).includes(stored) && stored !== initialLocale) {
      const next = stored as Locale
      writeCookieLocale(next)
      setLocaleState(next)
      document.documentElement.lang = next
      router.refresh()
    }
  }, [initialLocale, router])

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next)
      writeCookieLocale(next)
      window.localStorage.setItem(STORAGE_KEY, next)
      document.documentElement.lang = next
      // Re-render server components in the new language.
      router.refresh()
    },
    [router]
  )

  const value = useMemo<I18nValue>(
    () => ({ locale, setLocale, t: (key: string) => translate(locale, key) }),
    [locale, setLocale]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
