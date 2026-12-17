'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Facebook, Heart, Instagram, Mail } from 'lucide-react'
import { useI18n } from '@/lib/i18n/provider'
import { SOCIAL_LINKS, SUPPORT_EMAIL } from '@/lib/contact'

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
  whatsappCommunityLink,
}: {
  /** Join-community link, when an admin has set one. */
  whatsappCommunityLink?: string | null
}) {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-[#530c17] text-white">
      {/* Top photo band: spacious frame showing full royal couple faces with smooth gradient transition into footer */}
      <div className="relative h-40 w-full sm:h-48 md:h-56 lg:h-[240px]">
        <Image
          src="/images/footer-band.jpg"
          alt="Mali Vivah Wedding Couple"
          fill
          priority={false}
          sizes="100vw"
          className="object-cover object-[50%_28%]"
        />
        {/* Soft edge fade: subtle feather at top, perfectly transparent over couple's faces, smooth melt into footer maroon at bottom */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-[#530c17]/35 via-transparent via-50% to-[#530c17]"
        />
      </div>

      {/* Main columns */}
      <div className="container-page relative pb-8 pt-6 sm:pb-10 sm:pt-8">
        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
          {/* Brand — left aligned so it shares a baseline with the link columns */}
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <GoldEmblem className="h-9 w-9 shrink-0" />
              <p className="font-display text-[24px] font-bold leading-none tracking-tight sm:text-[26px]">
                <span className="text-white">{t('brand.name')}</span>
                <span className="text-gold-400">{t('brand.tld')}</span>
              </p>
            </div>
            <p className="mt-2 font-serif text-[13px] italic tracking-wide text-gold-300/90">
              आपले लोक, आपल्या संस्कारांची नाती
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-gold-300/85">
              <Heart className="h-2.5 w-2.5 shrink-0 fill-gold-400 text-gold-400" aria-hidden />
              {t('brand.tagline')}
            </p>
            <p className="mt-3.5 text-sm leading-relaxed text-white/75">
              {t('footer.description')}
            </p>
          </div>

          {/* Quick Links */}
          <nav aria-label={t('footer.heading.quick')}>
            <FooterHeading>{t('footer.heading.quick')}</FooterHeading>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map(({ href, key }) => (
                <li key={key} className="flex items-center gap-2">
                  <FloralBullet className="h-3 w-3 shrink-0 text-gold-400/80" />
                  <FooterLink href={href}>{t(key)}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Important Links */}
          <nav aria-label={t('footer.heading.important')}>
            <FooterHeading>{t('footer.heading.important')}</FooterHeading>
            <ul className="mt-4 space-y-2.5">
              {IMPORTANT_LINKS.map(({ href, key }) => (
                <li key={key} className="flex items-center gap-2">
                  <FloralBullet className="h-3 w-3 shrink-0 text-gold-400/80" />
                  <FooterLink href={href}>{t(key)}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Connect with us */}
          <div>
            <FooterHeading>{t('footer.heading.connect')}</FooterHeading>
            {/* Email: the official business contact channel */}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="group mt-4 flex w-full max-w-xs items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-3.5 py-3 transition-all hover:border-gold-400/50 hover:bg-white/10 active:scale-[0.98]"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-500 text-maroon-deep transition-transform group-hover:scale-105">
                <Mail className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <span>
                <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
                  {t('footer.haveQuestions')}
                </span>
                <span className="mt-0.5 block break-all text-sm font-bold leading-snug text-white group-hover:text-gold-300">
                  {SUPPORT_EMAIL}
                </span>
              </span>
            </a>

            {/* Official social profiles */}
            <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
              {t('footer.followUs')}
            </p>
            <div className="mt-2.5 flex items-center gap-2.5">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mali Vivah on Instagram"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-all hover:border-gold-400/50 hover:bg-white/10 hover:text-gold-300 active:scale-95"
              >
                <Instagram className="h-5 w-5" aria-hidden />
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mali Vivah on Facebook"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-all hover:border-gold-400/50 hover:bg-white/10 hover:text-gold-300 active:scale-95"
              >
                <Facebook className="h-5 w-5" aria-hidden />
              </a>
              {/* WhatsApp community. An admin-set link in the database wins;
                  otherwise the public invite constant is used. */}
              <a
                href={whatsappCommunityLink || SOCIAL_LINKS.whatsappCommunity}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('footer.joinCommunity')}
                title={t('footer.joinCommunity')}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-all hover:border-[#25d366]/60 hover:bg-[#25d366]/15 hover:text-[#25d366] active:scale-95"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
              </a>
            </div>

            <p className="mt-5 font-script text-[21px] leading-[1.25] text-gold-300/90 sm:text-[23px]">
              {t('footer.script')} ♡
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-gold-500/20 bg-black/10">
        <div className="container-page relative flex flex-col items-center justify-between gap-2.5 py-4 text-center lg:flex-row lg:text-left">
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
    <h3 className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white">
      {children}
      <span aria-hidden className="h-px w-7 bg-gold-500/50" />
    </h3>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-[14px] text-white/80 transition-colors hover:text-gold-300 hover:underline hover:underline-offset-4"
    >
      {children}
    </Link>
  )
}
