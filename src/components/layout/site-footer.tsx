'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, PhoneCall } from 'lucide-react'
import { useI18n } from '@/lib/i18n/provider'
import { SUPPORT_PHONE_CALL, SUPPORT_PHONE_DISPLAY, SUPPORT_WHATSAPP_NUMBER } from '@/lib/contact'

const QUICK_LINKS = [
  { href: '/', key: 'nav.home' },
  { href: '/search', key: 'footer.browseProfiles' },
  { href: '/packages', key: 'nav.packages' },
  { href: '/about#contact', key: 'nav.contact' },
]

const IMPORTANT_LINKS = [
  { href: '/terms-and-conditions', key: 'footer.terms' },
  { href: '/privacy-policy', key: 'footer.privacy' },
  { href: '/cancellation-and-refund', key: 'footer.cancellation' },
  { href: '/rules', key: 'footer.rules' },
]

function GoldEmblem({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 52" fill="none" aria-hidden className={className}>
      <path
        d="M26 44c-9.5-4.6-16-9.7-16-16.4 0-4.4 3.2-7.6 7.2-7.6 2.5 0 4.6 1.2 5.9 3.1L26 26l2.9-2.9a7.3 7.3 0 0 1 5.9-3.1c4 0 7.2 3.2 7.2 7.6C42 34.3 35.5 39.4 26 44Z"
        stroke="#e2b857"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="13" r="4.2" stroke="#e2b857" strokeWidth="1.8" />
      <path
        d="M28.5 6.5c-2.6 0-4.4 1.6-4.9 3.6l6.9 2.6c.4-2.7-1.3-6.2-2-6.2ZM20 18.5c1.8 2.4 5.2 3.4 8.6 2.6"
        stroke="#e2b857"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M26 40.5v-3M22.5 39.2l1.6-2.5M29.5 39.2l-1.6-2.5"
        stroke="#e2b857"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="26" cy="6" r="1.4" fill="#e2b857" />
    </svg>
  )
}

function FloralBullet({ className = 'h-3.5 w-3.5 text-gold-400' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 2c-.6 3.2-2.8 5.4-6 6 3.2.6 5.4 2.8 6 6 .6-3.2 2.8-5.4 6-6-3.2-.6-5.4-2.8-6-6Z" />
    </svg>
  )
}

export function SiteFooter({
  whatsappSupportNumber,
  whatsappCommunityLink,
}: {
  /** Digits with country code, from the admin WhatsApp config (fallback: static). */
  whatsappSupportNumber?: string | null
  /** Join-community link, when an admin has set one. */
  whatsappCommunityLink?: string | null
}) {
  const { t } = useI18n()
  const year = new Date().getFullYear()
  const supportNumber = whatsappSupportNumber ?? SUPPORT_WHATSAPP_NUMBER
  const supportLink = `https://wa.me/${supportNumber}?text=${encodeURIComponent(
    'Namaskar, I have a question about Mali Vivah'
  )}`

  return (
    <footer className="relative overflow-hidden bg-[#530c17] text-white">
      {/* Top photo band: spacious frame showing full royal couple faces with smooth gradient transition into footer */}
      <div className="relative h-72 w-full sm:h-84 md:h-96 lg:h-[440px]">
        <Image
          src="/images/footer-band.jpg"
          alt="Mali Vivah Wedding Couple"
          fill
          priority={false}
          sizes="100vw"
          className="object-cover object-[50%_24%]"
        />
        {/* Soft edge fade: subtle feather at top, perfectly transparent over couple's faces, smooth melt into footer maroon at bottom */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-[#530c17]/35 via-transparent via-50% to-[#530c17]"
        />
      </div>

      {/* Main columns */}
      <div className="container-page relative pb-14 pt-8 sm:pt-12">
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.45fr]">
          {/* Brand */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-gold-500/50" />
              <GoldEmblem className="h-12 w-12 shrink-0" />
              <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-500/50" />
            </div>
            <p className="mt-4 text-center font-display text-[26px] font-bold leading-none tracking-tight sm:text-3xl">
              <span className="text-white">{t('brand.name')}</span>
              <span className="text-gold-400">{t('brand.tld')}</span>
            </p>
            <p className="mt-2.5 text-center font-serif text-xs italic tracking-wider text-gold-300/90 sm:text-sm">
              आपले लोक, आपल्या संस्कारांची नाती
            </p>
            <p className="mt-3 flex items-center justify-center gap-2 text-center text-[9.5px] font-semibold uppercase tracking-[0.24em] text-gold-300/85">
              <span aria-hidden className="h-px w-5 bg-gold-500/60" />
              <Heart className="h-3 w-3 fill-gold-400 text-gold-400" aria-hidden />
              {t('brand.tagline')}
              <Heart className="h-3 w-3 fill-gold-400 text-gold-400" aria-hidden />
              <span aria-hidden className="h-px w-5 bg-gold-500/60" />
            </p>
            <p className="mt-6 text-left text-sm leading-relaxed text-white/75">
              {t('footer.description')}
            </p>
          </div>

          {/* Quick Links */}
          <nav aria-label={t('footer.heading.quick')}>
            <FooterHeading>{t('footer.heading.quick')}</FooterHeading>
            <ul className="mt-5 space-y-3">
              {QUICK_LINKS.map(({ href, key }) => (
                <li key={key} className="flex items-center gap-2.5">
                  <FloralBullet className="h-3 w-3 shrink-0 text-gold-400/80" />
                  <FooterLink href={href}>{t(key)}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Important Links */}
          <nav aria-label={t('footer.heading.important')}>
            <FooterHeading>{t('footer.heading.important')}</FooterHeading>
            <ul className="mt-5 space-y-3">
              {IMPORTANT_LINKS.map(({ href, key }) => (
                <li key={key} className="flex items-center gap-2.5">
                  <FloralBullet className="h-3 w-3 shrink-0 text-gold-400/80" />
                  <FooterLink href={href}>{t(key)}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Connect with us */}
          <div>
            <FooterHeading>{t('footer.heading.connect')}</FooterHeading>
            <a
              href={supportLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-6 inline-flex max-w-xs items-center gap-3.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 shadow-md transition-all hover:border-gold-400/50 hover:bg-white/10 active:scale-[0.98]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#25d366] text-white shadow-md transition-transform group-hover:scale-105">
                {/* WhatsApp glyph */}
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-6 w-6">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
                </svg>
              </span>
              <span>
                <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
                  {t('footer.haveQuestions')}
                </span>
                <span className="mt-0.5 block text-sm font-bold leading-snug text-white group-hover:text-gold-300">
                  {t('footer.whatsapp')}
                </span>
              </span>
            </a>

            {/* Helpline Call Link */}
            <a
              href={`tel:${SUPPORT_PHONE_CALL}`}
              className="group mt-3 inline-flex max-w-xs items-center gap-3.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 shadow-md transition-all hover:border-gold-400/50 hover:bg-white/10 active:scale-[0.98]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-500 text-maroon-deep shadow-md transition-transform group-hover:scale-105">
                <PhoneCall className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
                  Call Helpline
                </span>
                <span className="mt-0.5 block text-sm font-bold leading-snug text-white group-hover:text-gold-300">
                  {SUPPORT_PHONE_DISPLAY}
                </span>
              </span>
            </a>

            {whatsappCommunityLink && (
              <a
                href={whatsappCommunityLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-3.5 inline-flex max-w-xs items-center gap-3.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 shadow-md transition-all hover:border-gold-400/50 hover:bg-white/10 active:scale-[0.98]"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#25d366] text-white shadow-md transition-transform group-hover:scale-105">
                  <Heart className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
                    Community
                  </span>
                  <span className="mt-0.5 block text-sm font-bold leading-snug text-white group-hover:text-gold-300">
                    Join the WhatsApp community
                  </span>
                </span>
              </a>
            )}

            <p className="mt-7 font-script text-[26px] leading-[1.25] text-gold-300/90 sm:text-[29px]">
              {t('footer.script')} ♡
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-gold-500/20 bg-black/10">
        <div className="container-page relative flex flex-col items-center justify-between gap-4 py-6 text-center lg:flex-row lg:text-left">
          <p className="order-2 text-xs text-white/70 sm:text-sm lg:order-1">
            © 2024–{year} {t('footer.rightsText')}
          </p>
          <div className="order-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-gold-300 sm:text-xs lg:order-2">
            <FloralBullet className="h-2.5 w-2.5 text-gold-400" />
            <span>{t('footer.slogan')}</span>
            <FloralBullet className="h-2.5 w-2.5 text-gold-400" />
          </div>
          <p className="order-3 text-xs font-medium text-gold-300/80 sm:text-sm lg:order-3">
            संबंध विश्वासाचे, साथ आयुष्यभराची...
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.22em] text-white">
      {children}
      <span aria-hidden className="h-px w-7 bg-gold-500/50" />
    </h3>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-[14.5px] text-white/80 transition-colors hover:text-gold-300 hover:underline hover:underline-offset-4"
    >
      {children}
    </Link>
  )
}
