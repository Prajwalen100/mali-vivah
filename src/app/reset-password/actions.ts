'use server'

/**
 * Audit hook for the reset screen.
 *
 * The password change itself happens in the browser against Supabase Auth
 * (so the new password never travels through this app's server), but the fact
 * that it happened belongs in the activity stream. `log_activity` is
 * service-role only and scrubs credential-bearing metadata keys, so nothing
 * sensitive is stored — only that the account's password changed, and when.
 */
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/env'

export async function recordPasswordChanged(): Promise<void> {
  if (!isSupabaseConfigured) return
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const admin = createAdminClient()
    await admin.rpc('log_activity', {
      p_user_id: user.id,
      p_event: 'password_changed',
      p_metadata: {},
    })
  } catch (error) {
    // Never fail the member's password change over an audit write.
    console.warn('[reset] password_changed audit skipped:', error)
  }
}
