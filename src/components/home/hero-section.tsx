'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarDays,
  Eye,
  Gift,
  Heart,
  Search,
  Send,
  Star,
} from 'lucide-react'
import { useI18n } from '@/lib/i18n/provider'
import { LeafSprig } from '@/components/home/ornaments'

function FloatCard({
  icon,
  iconClass,
  title,
  sub,
  className = '',
  floatClass = 'animate-float-soft',
}: {
  icon: ReactNode
  iconClass: string
  title: string
  sub: string
  className?: string
  floatClass?: string
}) {
  return (
    <div
      className={`absolute z-20 items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-card-float ring-1 ring-stone-100 backdrop-blur ${floatClass} ${className}`}
    >
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${iconClass}`}>
        {icon}
      </span>
      <span>
        <span className="block text-[13.5px] font-bold leading-tight text-ink">{title}</span>
        <span className="mt-0.5 block max-w-[150px] text-[11.5px] leading-snug text-stone-500">{sub}</span>
      </span>
    </div>
  )
}

export function HeroSection() {
  const { t } = useI18n()

  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="container-page relative grid items-center gap-12 pb-28 pt-10 sm:pt-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8 lg:pb-32 lg:pt-16">
        {/* ---------- Left: copy ---------- */}
        <div className="relative z-10 max-w-xl">
          <p className="text-[13px] font-medium uppercase tracking-[0.38em] text-gold-600">
            {t('home.hero.welcome')}
          </p>
          <h1 className="mt-3 font-display text-[52px] font-bold leading-[1.02] tracking-tight sm:text-7xl lg:text-[76px]">
            <span className="text-maroon">{t('brand.name')}</span>
            <span className="text-gold-600">{t('brand.tld')}</span>
          </h1>

          <div className="mt-6 h-[2px] w-16 bg-gold-500" aria-hidden />

          <h2 className="mt-6 font-display text-[30px] font-medium leading-[1.25] text-ink sm:text-4xl">
            {t('home.hero.headlineA')}
            <br />
            <span className="font-bold text-maroon">{t('home.hero.headlineB')}</span>
          </h2>

          <p className="mt-4 font-display text-lg italic text-stone-500">
            {t('home.hero.sub')}
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              href="/search"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-maroon px-7 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-maroon/25 transition-all hover:bg-maroon-dark"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden />
              {t('home.hero.find')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link
              href="/packages"
              className="inline-flex items-center justify-center gap-2.5 rounded-full border-[1.5px] border-maroon/70 bg-white/70 px-7 py-[13px] text-[15px] font-semibold text-maroon transition-all hover:bg-maroon hover:text-white"
            >
              <Gift className="h-[18px] w-[18px]" aria-hidden />
              {t('home.hero.packages')}
            </Link>
          </div>

          {/* Attractive Trust Badge: Avatars + 4.9 Rating + Trusted by 1000+ Families */}
          <div className="mt-9 inline-flex flex-wrap items-center gap-3.5 rounded-2xl border border-gold-400/40 bg-white/85 p-2.5 pr-5 shadow-sm backdrop-blur-sm sm:rounded-full">
            {/* Overlapping member avatars cluster */}
            <div className="flex -space-x-2.5 overflow-hidden pl-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/profiles/bride-1.jpg"
                alt="Member"
                className="inline-block h-9 w-9 rounded-full object-cover ring-2 ring-white"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/profiles/groom-1.jpg"
                alt="Member"
                className="inline-block h-9 w-9 rounded-full object-cover ring-2 ring-white"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/profiles/bride-2.jpg"
                alt="Member"
                className="inline-block h-9 w-9 rounded-full object-cover ring-2 ring-white"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/profiles/groom-2.jpg"
                alt="Member"
                className="inline-block h-9 w-9 rounded-full object-cover ring-2 ring-white"
              />
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gold-400 text-[10.5px] font-black tracking-tight text-maroon-deep ring-2 ring-white shadow-sm">
                +1k
              </span>
            </div>

            {/* Stars & Trust Text */}
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
                  ))}
                </span>
                <span className="rounded-full bg-amber-100/80 px-2 py-0.5 text-[11.5px] font-black text-amber-900 ring-1 ring-amber-300/70">
                  4.9 / 5.0
                </span>
              </div>
              <p className="mt-0.5 text-[13.5px] font-bold text-ink">
                {t('home.hero.trustedBy')}{' '}
                <span className="font-medium text-stone-500">· {t('home.hero.ratingSub')}</span>
              </p>
            </div>
          </div>
        </div>

        {/* ---------- Right: portrait + floating cards ---------- */}
        <div className="relative z-10 mx-auto w-full max-w-[600px] lg:max-w-[650px]">
          <div className="relative mx-auto aspect-[1.34/1] w-full max-w-[550px] lg:max-w-[600px]">
            {/* soft halo behind */}
            <div
              aria-hidden
              className="absolute inset-0 scale-[1.04] rounded-[130px_170px_120px_160px] bg-cream-deeper/70 shadow-inner"
            />
            <div
              aria-hidden
              className="absolute -inset-3 rounded-[136px_176px_126px_166px] border border-gold-400/50"
            />

            {/* portrait with organic curve matching reference */}
            <div className="absolute inset-0 overflow-hidden rounded-[130px_170px_120px_160px] shadow-2xl shadow-maroon/15 ring-8 ring-white/50">
              <Image
                src="/images/hero-couple.jpg"
                alt="Smiling Mali bride and groom in traditional wedding attire"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 600px"
                className="object-cover object-[center_18%]"
              />
            </div>

            {/* leaf decorations */}
            <LeafSprig className="pointer-events-none absolute -top-8 left-[22%] h-24 w-12 -rotate-12 opacity-80" />
            <LeafSprig className="pointer-events-none absolute -left-9 top-[40%] h-28 w-14 -rotate-[24deg] opacity-70" />
            <LeafSprig className="pointer-events-none absolute -bottom-5 right-[16%] h-24 w-12 rotate-[150deg] opacity-70" />
            <LeafSprig className="pointer-events-none absolute -right-6 bottom-[20%] hidden h-20 w-10 rotate-[70deg] opacity-65 xl:block" />

            {/* floating cards (desktop) - positioned cleanly outside faces with clear headroom */}
            <FloatCard
              icon={<Heart className="h-5 w-5 fill-maroon text-maroon" aria-hidden />}
              iconClass="bg-rose-100"
              title={t('home.hero.compat.title')}
              sub={t('home.hero.compat.sub')}
              className="-left-12 sm:-left-16 lg:-left-20 -top-6 sm:-top-8 lg:-top-9 hidden md:flex"
            />
            <FloatCard
              icon={<CalendarDays className="h-5 w-5 text-amber-700" aria-hidden />}
              iconClass="bg-amber-100"
              title={t('home.hero.daily.title')}
              sub={t('home.hero.daily.sub')}
              className="-right-4 sm:-right-8 lg:-right-10 -top-6 sm:-top-8 lg:-top-9 hidden md:flex"
              floatClass="animate-float-soft-delayed"
            />
            <FloatCard
              icon={<Send className="h-5 w-5 text-emerald-800" aria-hidden />}
              iconClass="bg-[#dde9dc]"
              title={t('home.hero.express.title')}
              sub={t('home.hero.express.sub')}
              className="-left-6 sm:-left-10 lg:-left-14 bottom-8 sm:bottom-10 hidden md:flex"
              floatClass="animate-float-soft-delayed"
            />
            <FloatCard
              icon={<Eye className="h-5 w-5 text-violet-800" aria-hidden />}
              iconClass="bg-violet-100"
              title={t('home.hero.viewed.title')}
              sub={t('home.hero.viewed.sub')}
              className="-right-4 sm:-right-6 lg:-right-8 bottom-1 sm:bottom-2 hidden md:flex"
            />

            {/* script note - positioned cleanly outside portrait in empty cream margin */}
            <div aria-hidden className="pointer-events-none absolute -right-8 sm:-right-12 lg:-right-16 xl:-right-20 top-[34%] hidden select-none text-center md:block">
              <p className="rotate-[4deg] font-script text-[26px] lg:text-[28px] leading-[1.12] text-[#9c6a26] drop-shadow-sm">
                {t('home.hero.script1')}
                <br />
                {t('home.hero.script2').split(' ')[0]}
                <br />
                {t('home.hero.script2').split(' ').slice(1).join(' ')}
              </p>
              <Heart className="mx-auto mt-1 h-3.5 w-3.5 rotate-[8deg] text-[#9c6a26]" aria-hidden />
            </div>
          </div>

          {/* floating cards (mobile grid) */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 md:hidden">
            {[
              {
                icon: <Heart className="h-5 w-5 fill-maroon text-maroon" aria-hidden />,
                iconClass: 'bg-rose-100',
                title: t('home.hero.compat.title'),
                sub: t('home.hero.compat.sub'),
              },
              {
                icon: <CalendarDays className="h-5 w-5 text-amber-700" aria-hidden />,
                iconClass: 'bg-amber-100',
                title: t('home.hero.daily.title'),
                sub: t('home.hero.daily.sub'),
              },
              {
                icon: <Send className="h-5 w-5 text-emerald-800" aria-hidden />,
                iconClass: 'bg-[#dde9dc]',
                title: t('home.hero.express.title'),
                sub: t('home.hero.express.sub'),
              },
              {
                icon: <Eye className="h-5 w-5 text-violet-800" aria-hidden />,
                iconClass: 'bg-violet-100',
                title: t('home.hero.viewed.title'),
                sub: t('home.hero.viewed.sub'),
              },
            ].map((c) => (
              <div
                key={c.title}
                className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-card-float ring-1 ring-stone-100"
              >
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${c.iconClass}`}>
                  {c.icon}
                </span>
                <span>
                  <span className="block text-[13.5px] font-bold leading-tight text-ink">{c.title}</span>
                  <span className="mt-0.5 block text-[11.5px] leading-snug text-stone-500">{c.sub}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* bottom wave into next section */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 leading-none">
        <svg viewBox="0 0 1440 96" preserveAspectRatio="none" className="h-[64px] w-full sm:h-[84px]">
          <path
            d="M0,64 C240,96 420,16 720,48 C1020,80 1220,96 1440,40 L1440,96 L0,96 Z"
            fill="#ffffff"
          />
          <path
            d="M0,64 C240,96 420,16 720,48 C1020,80 1220,96 1440,40"
            fill="none"
            stroke="#e8c87e"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
        </svg>
        <LeafSprig className="absolute bottom-2 right-[6%] hidden h-20 w-10 rotate-[140deg] opacity-60 lg:block" />
      </div>
    </section>
  )
}
