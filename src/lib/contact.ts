/**
 * Single source of truth for public contact channels.
 *
 * Business contact only: no personal mobile number is published anywhere on
 * the site. Support runs through the official email address and the official
 * social profiles below.
 */
export const SUPPORT_EMAIL = 'Inquiry@malivivah.com'

/** Official Mali Vivah social profiles (shown in the footer). */
export const SOCIAL_LINKS = {
  instagram:
    'https://www.instagram.com/mali.vivah?vrfl=MWVueXhwZmUxbWVhOA%3D%3D&utm_source=qr',
  facebook: 'https://www.facebook.com/share/1NH4wmzhGW/?mibextid=wwXIfr',
  /**
   * Public WhatsApp community invite. Used in the footer when an admin has
   * not set a community link in the database.
   */
  whatsappCommunity: 'https://chat.whatsapp.com/JtHPauEyjN2Lkrxs8R1tpl',
} as const

export function supportMailto(subject: string): string {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`
}
