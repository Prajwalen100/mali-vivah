/**
 * The locale cookie is the single source of truth for language across the
 * whole site. It is readable on the server (so server components render in
 * the chosen language on first paint) and writable from the client toggle,
 * which keeps the selection consistent while navigating.
 */
export const LOCALE_COOKIE = 'mali-vivah-locale'
/** One year, in seconds. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365
