import { headers } from 'next/headers'
import { env } from '@/lib/env'

/**
 * The origin the BROWSER actually used, for links we ask Supabase to send
 * people back to.
 *
 * `next dev -H 0.0.0.0` makes request URLs read http://0.0.0.0:3000 even when
 * the visitor is on http://localhost:3000, and a redirect across origins drops
 * the session cookies. Behind a proxy (Vercel) the forwarded headers carry the
 * public host. NEXT_PUBLIC_SITE_URL is the last resort.
 *
 * Only callable inside a request (Server Component, Route Handler, Server
 * Action).
 */
export function publicOrigin(fallback: string = env.siteUrl): string {
  try {
    const h = headers()
    const host = h.get('x-forwarded-host') ?? h.get('host')
    if (!host) return fallback
    const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https')
    return `${proto}://${host}`
  } catch {
    return fallback
  }
}

/**
 * Where /auth/callback should land someone after it has exchanged their code.
 * Supabase only ever appends `code` to the redirect URL it was given, so the
 * destination travels in this short-lived cookie instead of the query string —
 * which also keeps the redirect URL byte-identical to the one allow-listed on
 * the Supabase project.
 */
export const POST_AUTH_COOKIE = 'mv-post-auth'
