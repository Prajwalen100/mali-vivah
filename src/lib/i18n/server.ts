import 'server-only'

import { cookies } from 'next/headers'
import { defaultLocale, locales, translate, type Locale } from './dictionaries'
import { LOCALE_COOKIE } from './cookie'

/** The visitor's chosen locale, read from the cookie set by the toggle. */
export function getLocale(): Locale {
  const value = cookies().get(LOCALE_COOKIE)?.value
  return (locales as readonly string[]).includes(value ?? '')
    ? (value as Locale)
    : defaultLocale
}

/**
 * Server-side translator, the counterpart of `useI18n()` in client
 * components. Reading the cookie opts the page into dynamic rendering, which
 * is what we want: the same URL must be able to render in either language.
 */
export function getT(): { locale: Locale; t: (key: string) => string } {
  const locale = getLocale()
  return { locale, t: (key: string) => translate(locale, key) }
}
