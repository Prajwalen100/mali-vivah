/**
 * Single source of truth for public contact channels.
 * Customer support phone and WhatsApp: +91 96072 74398
 */
export const SUPPORT_EMAIL = 'hello@mali-vivah.com'
export const SUPPORT_PHONE_DISPLAY = '+91 96072 74398'
export const SUPPORT_PHONE_CALL = '+919607274398'
export const SUPPORT_WHATSAPP_NUMBER = '919607274398'

export function whatsappLink(prefill: string): string {
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(prefill)}`
}
