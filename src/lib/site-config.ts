import 'server-only'

import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/env'
import { SUPPORT_EMAIL } from '@/lib/contact'

/**
 * Authoritative, admin-managed site configuration.
 *
 * WhatsApp values and editable website copy live in the database
 * (`whatsapp_config`, `site_content` — migrations 20260919020000), managed
 * from /admin/whatsapp and /admin/content. The static values in
 * `src/lib/contact.ts` remain ONLY as a safe fallback for environments where
 * the tables are empty or the RPCs are not installed yet; production
 * behaviour reads the database.
 *
 * No personal mobile number is published on the public site. `supportNumber`
 * and `supportLink` exist only for the admin console, and are null until an
 * admin configures an official business number.
 */

export type WhatsAppConfig = {
  /** Join-the-community invite link (https://chat.whatsapp.com/…). Null until an admin sets one. */
  communityLink: string | null
  /** Admin-only support chat link (https://wa.me/…). Null when unconfigured. */
  supportLink: string | null
  /** Admin-only: digits with country code (e.g. 919876543210). Null when unconfigured. */
  supportNumber: string | null
  supportEmail: string
  /** True when the values came from the database (false = static fallback). */
  fromDatabase: boolean
}

function staticWhatsAppConfig(): WhatsAppConfig {
  return {
    communityLink: null,
    supportLink: null,
    supportNumber: null,
    supportEmail: SUPPORT_EMAIL,
    fromDatabase: false,
  }
}

/**
 * The live WhatsApp configuration. Never throws — an unreachable database or
 * an empty/invalid row falls back to the static constants.
 */
export async function getWhatsAppConfig(): Promise<WhatsAppConfig> {
  if (!isSupabaseConfigured) return staticWhatsAppConfig()
  try {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_whatsapp_config')
    if (error) return staticWhatsAppConfig()
    const cfg = data as {
      community_link?: string | null
      support_link?: string | null
      support_number?: string | null
    } | null
    if (!cfg) return staticWhatsAppConfig()

    const supportNumber = /^91\d{10}$/.test(cfg.support_number ?? '')
      ? cfg.support_number!
      : null

    const communityLink =
      cfg.community_link && /^https:\/\/(chat\.whatsapp\.com|wa\.me)\/.+/.test(cfg.community_link)
        ? cfg.community_link
        : null

    return {
      communityLink,
      supportLink:
        cfg.support_link && /^https:\/\/wa\.me\/\d+/.test(cfg.support_link)
          ? cfg.support_link
          : supportNumber
            ? `https://wa.me/${supportNumber}`
            : null,
      supportNumber,
      supportEmail: SUPPORT_EMAIL,
      fromDatabase: true,
    }
  } catch {
    return staticWhatsAppConfig()
  }
}

/**
 * Admin-only: build a support wa.me link with a prefilled (encoded) message.
 * Returns null when no official support number is configured, so callers never
 * render a dead link or expose a personal number.
 */
export function supportWhatsappLink(cfg: WhatsAppConfig, prefill?: string): string | null {
  if (!cfg.supportNumber) return cfg.supportLink
  if (!prefill) return cfg.supportLink
  return `https://wa.me/${cfg.supportNumber}?text=${encodeURIComponent(prefill)}`
}

export type ContentBlock = {
  title: string
  body: string
}

/**
 * One editable copy block by key. Returns null when the block is missing or
 * inactive so the caller renders its built-in fallback copy.
 */
export async function getSiteContent(key: string): Promise<ContentBlock | null> {
  if (!isSupabaseConfigured) return null
  try {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_site_content', { p_key: key })
    if (error) return null
    const block = data as { title?: string | null; body?: string | null } | null
    if (!block || !block.body) return null
    return { title: block.title ?? '', body: block.body }
  } catch {
    return null
  }
}
