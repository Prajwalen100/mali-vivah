import type { Metadata } from 'next'
import Link from 'next/link'
import { BadgeCheck, Check, Crown, Gift, Heart, Lock, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/env'
import {
  fallbackPackages,
  getActiveSubscription,
  isPromotionalPlatinumSubscription,
  promotionalPlatinumLabel,
} from '@/lib/profile/subscription'
import { PurchaseButton } from '@/components/profile/purchase-button'
import { getSafeRedirect } from '@/lib/navigation'
import type { PackageRow } from '@/lib/supabase/database.types'
import { getT } from '@/lib/i18n/server'

export const metadata: Metadata = { title: 'Packages' }
export const dynamic = 'force-dynamic'

export default async function PackagesPage({
  searchParams,
}: {
  searchParams?: { payment?: string; next?: string; reason?: string }
}) {
  const { t, locale } = getT()
  const supabase = isSupabaseConfigured ? createClient() : null
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } }

  const safeNext = searchParams?.next ? getSafeRedirect(searchParams.next, '') : ''

  // Live packages from the DB, with a static fallback when the table is missing.
  let packages: PackageRow[] = []
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .eq('is_active', true)
        .order('sort_order')
      if (!error && data && data.length > 0) packages = data as PackageRow[]
    } catch {
      packages = []
    }
  }
  if (packages.length === 0) {
    packages = fallbackPackages() as unknown as PackageRow[]
  }

  const subscription = supabase ? await getActiveSubscription(supabase, user?.id ?? null) : null

  return (
    <section className="bg-cream">
      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.34em] text-gold-700">
            {t('packages.kicker')}
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-maroon sm:text-5xl">
            {t('packages.title')}
          </h1>
          <p className="mt-3 text-sm text-stone-600 sm:text-base">
            {t('packages.subtitle')}
          </p>
        </div>

        {searchParams?.payment === 'success' && (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900 shadow-sm">
            <div className="flex items-start gap-3">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <span>
                <span className="font-bold">{t('packages.paid.title')}</span> {subscription ? (
                  <>{t('packages.paid.activeBefore')}{' '}<Link href="/profile/edit" className="font-semibold underline underline-offset-2">{t('packages.paid.yourProfile')}</Link>{' '}{t('packages.paid.activeAfter')}</>
                ) : (
                  <>{t('packages.paid.processing')}</>
                )}
              </span>
            </div>
            {safeNext ? (
              <div className="mt-4 border-t border-emerald-200/60 pt-3">
                <Link
                  href={safeNext}
                  className="btn-primary inline-flex items-center gap-2 text-xs py-2 px-4"
                >
                  {t('packages.continue')} &rarr;
                </Link>
              </div>
            ) : null}
          </div>
        )}
        {searchParams?.payment === 'pending' && (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-center text-sm text-amber-900">
            {t('packages.pending')}
          </div>
        )}
        {searchParams?.payment === 'cancelled' && (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-stone-200 bg-white/70 px-5 py-4 text-center text-sm text-stone-600">
            {t('packages.cancelled')}
          </div>
        )}

        {(searchParams?.reason === 'stories' || safeNext.includes('success-stories')) && !subscription && (
          <div className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-gold-400/50 bg-amber-50/80 px-5 py-4 text-sm text-maroon shadow-sm">
            <Heart className="mt-0.5 h-5 w-5 shrink-0 text-maroon fill-gold-300" />
            <div>
              <p className="font-bold">{t('packages.stories.title')}</p>
              <p className="mt-1 text-stone-700">{t('packages.stories.body')}</p>
            </div>
          </div>
        )}

        {user && subscription && isPromotionalPlatinumSubscription(subscription) ? (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-gold-400/60 bg-gradient-to-br from-maroon-deep to-brand-800 px-5 py-4 text-sm text-white shadow-card-float">
            <div className="flex items-start gap-3">
              <Crown className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden />
              <span>
                <span className="font-display text-base font-bold text-gold-200">
                  {t('packages.promo.activeTitle')}
                </span>
                <span className="mt-1 block text-white/85">
                  {t('packages.promo.youHold')}{' '}
                  <span className="font-semibold">
                    {promotionalPlatinumLabel(subscription.package_slug)}
                  </span>{' '}
                  {t('packages.until')}{' '}
                  <span className="font-semibold">{formatDate(subscription.expires_at, locale)}</span>.{' '}
                  {t('packages.promo.activeBody')}
                </span>
              </span>
            </div>
            {safeNext ? (
              <div className="mt-4 border-t border-white/15 pt-3">
                <Link
                  href={safeNext}
                  className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-maroon-deep hover:bg-gold-300"
                >
                  {t('packages.continue')} &rarr;
                </Link>
              </div>
            ) : null}
          </div>
        ) : user && subscription ? (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900 shadow-sm">
            <div className="flex items-start gap-3">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <span>
                {t('packages.active.have')}
                {subscription.package_slug ? (
                  <>
                    {' '}
                    (<span className="font-semibold">{prettySlug(subscription.package_slug)}</span>)
                  </>
                ) : null}
                , {t('packages.active.validTill')}{' '}
                <span className="font-semibold">{formatDate(subscription.expires_at, locale)}</span>.{' '}
                {t('packages.active.unlocked')}
              </span>
            </div>
            {safeNext ? (
              <div className="mt-4 border-t border-emerald-200/60 pt-3">
                <Link
                  href={safeNext}
                  className="btn-primary inline-flex items-center gap-2 text-xs py-2 px-4"
                >
                  {t('packages.continue')} &rarr;
                </Link>
              </div>
            ) : null}
          </div>
        ) : user ? (
          <div className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-gold-400/50 bg-gold-100/50 px-5 py-4 text-sm text-maroon-deep">
            <Lock className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              {t('packages.free.before')}{' '}
              <span className="font-semibold">{t('packages.free.plan')}</span>
              {t('packages.free.after')}
            </span>
          </div>
        ) : (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-stone-200 bg-white/70 px-5 py-4 text-center text-sm text-stone-600">
            <Link
              href={safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : '/login'}
              className="font-semibold text-maroon underline underline-offset-2"
            >
              {t('nav.login')}
            </Link>{' '}
            {t('packages.loginToBuy.middle')}{' '}
            <Link
              href={safeNext ? `/register?next=${encodeURIComponent(safeNext)}` : '/register'}
              className="font-semibold text-maroon underline underline-offset-2"
            >
              {t('packages.registerFree')}
            </Link>{' '}
            {t('packages.loginToBuy.end')}
          </div>
        )}

        {/* Platinum Launch Offer — temporary launch promotion. FREE grants,
            never a purchasable package and never worded as a payment. The
            three paid packages below (and their prices) are unchanged. */}
        <div className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-[26px] border border-gold-400/50 bg-gold-100/40 ring-1 ring-gold-300/40">
          <div className="px-6 py-6 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-maroon-deep text-gold-300">
                <Crown className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-700">
                  {t('packages.promo.kicker')}
                </p>
                <h2 className="font-display text-xl font-bold leading-tight text-maroon sm:text-2xl">
                  {t('packages.promo.title')}
                </h2>
              </div>
            </div>

            <p className="mt-3 text-sm text-stone-700">{t('packages.promo.lead')}</p>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Sparkles,
                  label: t('packages.promo.first100'),
                  body: t('packages.promo.first100Body'),
                },
                {
                  icon: Gift,
                  label: t('packages.promo.after100'),
                  body: t('packages.promo.after100Body'),
                },
              ].map(({ icon: Icon, label, body }) => (
                <li
                  key={label}
                  className="flex items-start gap-3 rounded-2xl bg-white/80 px-4 py-3.5 ring-1 ring-gold-300/50"
                >
                  <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold-600" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-maroon">{label}</p>
                    <p className="mt-0.5 text-sm leading-snug text-stone-600">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="border-t border-gold-300/50 bg-gold-200/25 px-6 py-3 text-xs leading-relaxed text-stone-600 sm:px-8">
            {t('packages.promo.note')}
          </p>
        </div>

        <ul className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
          {packages.map((pkg, i) => {
            const featured = i === 1
            return (
              <li
                key={pkg.slug}
                className={[
                  'relative flex flex-col rounded-[26px] p-7 ring-1',
                  featured
                    ? 'bg-maroon-deep text-white shadow-2xl shadow-maroon/30 ring-maroon-deep'
                    : 'bg-white text-stone-800 shadow-card-float ring-stone-100',
                ].join(' ')}
              >
                {featured && (
                  <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gold-400 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wide text-maroon-deep shadow">
                    <Crown className="h-3.5 w-3.5" /> {t('packages.mostPopular')}
                  </span>
                )}
                <h2 className={`font-display text-xl font-bold ${featured ? 'text-white' : 'text-maroon'}`}>
                  {pkg.name}
                </h2>
                <p className={`mt-1 text-[13px] ${featured ? 'text-white/70' : 'text-stone-500'}`}>
                  {pkg.description}
                </p>
                <p className="mt-4 flex items-baseline gap-1.5">
                  <span className={`font-display text-4xl font-bold ${featured ? 'text-gold-300' : 'text-maroon'}`}>
                    ₹{pkg.price_inr.toLocaleString('en-IN')}
                  </span>
                  <span className={`text-xs ${featured ? 'text-white/60' : 'text-stone-500'}`}>
                    / {pkg.duration_days} {t('packages.days')}
                  </span>
                </p>
                <ul className={`mt-5 flex-1 space-y-2.5 text-[13.5px] ${featured ? 'text-white/85' : 'text-stone-600'}`}>
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? 'text-gold-300' : 'text-emerald-600'}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  {user ? (
                    <PurchaseButton
                      packageId={pkg.id}
                      packageSlug={pkg.slug}
                      priceInr={pkg.price_inr}
                      featured={featured}
                      hasActive={Boolean(subscription)}
                      next={safeNext || undefined}
                    />
                  ) : (
                    <Link
                      href={safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : '/login'}
                      className={
                        featured
                          ? 'inline-flex w-full items-center justify-center rounded-full bg-gold-400 px-6 py-2.5 text-sm font-bold text-maroon-deep hover:bg-gold-300'
                          : 'btn-secondary w-full'
                      }
                    >
                      {t('packages.logInToBuy')}
                    </Link>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mx-auto mt-10 max-w-3xl rounded-2xl bg-white/70 px-6 py-5 text-center text-[13px] leading-relaxed text-stone-600 ring-1 ring-stone-200/60">
          <span className="font-semibold text-maroon">{t('packages.reveal.title')}</span>{' '}
          {t('packages.reveal.body')}
        </div>
      </div>
    </section>
  )
}

function prettySlug(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function formatDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale === 'mr' ? 'mr-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
