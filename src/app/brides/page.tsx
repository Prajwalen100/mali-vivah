import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CalendarDays, ChevronDown, MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/env'
import { BrowseGrid } from '@/components/profile/browse-grid'
import { hasActiveSubscription } from '@/lib/profile/subscription'
import { AGE_OPTIONS, cityOptions } from '@/lib/profile/profile-schema'
import type { MatchCard as MatchCardType } from '@/lib/supabase/database.types'
import { getT } from '@/lib/i18n/server'

export const metadata: Metadata = {
  title: 'Brides',
  description: 'Browse verified Mali Samaj bride profiles.',
}
export const dynamic = 'force-dynamic'

type Params = {
  ageFrom?: string
  ageTo?: string
  location?: string
}

/**
 * Brides page — every ACTIVE profile whose gender is `female`.
 * Gender comes from the profile wizard (matrimony_profiles.gender).
 */
export default async function BridesPage({ searchParams }: { searchParams?: Params }) {
  const { t } = getT()
  if (!isSupabaseConfigured) redirect('/login')
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const minAge = parseNum(searchParams?.ageFrom)
  const maxAge = parseNum(searchParams?.ageTo)
  const city = searchParams?.location

  const isGuest = !user
  const [{ data, error }, isPaid] = await Promise.all([
    supabase.rpc('search_matches', {
      p_looking_for: 'female',
      p_min_age: minAge,
      p_max_age: maxAge,
      p_city: city || null,
      // Sub-community filtering is an advanced (Premium/VIP) filter and
      // lives on /search — the RPC ignores it for everyone else.
      // Logged-out visitors get the five-card preview; members can browse all
      // matching active profiles (including the profile they created).
      p_limit: isGuest ? 5 : 200,
    }),
    hasActiveSubscription(supabase, user?.id),
  ])

  // Defensive: the RPC already filters by gender, but never show a groom here
  // even if an older RPC version ignored the filter.
  const matches = ((data ?? []) as MatchCardType[]).filter((m) => m.gender !== 'male')

  return (
    <section className="bg-cream">
      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.34em] text-gold-700">
            {t('browse.kicker')}
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-maroon sm:text-5xl">
            {t('browse.bride.title')}
          </h1>
          <p className="mt-3 text-sm text-stone-600 sm:text-base">
            {t('browse.bride.subtitle')}
          </p>
          {isGuest && (
            <p className="mt-3 text-sm font-semibold text-maroon">
              {t('browse.bride.preview')}
            </p>
          )}
        </div>

        <form
          action="/brides"
          method="get"
          className="mx-auto mt-8 max-w-5xl rounded-[28px] bg-maroon-deep px-6 py-6 shadow-2xl shadow-maroon/30 sm:px-8"
        >
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-[0.8fr_0.8fr_1fr_auto] lg:items-end">
            <Field label={t('browse.ageFrom')}>
              <Select
                name="ageFrom"
                options={AGE_OPTIONS.map(String)}
                defaultValue={searchParams?.ageFrom}
                anyLabel={t('browse.any')}
              />
            </Field>
            <Field label={t('browse.ageTo')}>
              <Select
                name="ageTo"
                options={AGE_OPTIONS.map(String)}
                defaultValue={searchParams?.ageTo}
                anyLabel={t('browse.any')}
              />
            </Field>
            <Field label={t('browse.location')}>
              <Select
                name="location"
                options={[...cityOptions]}
                defaultValue={searchParams?.location}
                icon={<MapPin className="h-4 w-4 text-maroon/60" />}
                anyLabel={t('browse.any')}
              />
            </Field>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-6 py-2.5 text-sm font-bold text-maroon-deep shadow-lg hover:bg-gold-300 sm:w-auto"
            >
              <Search className="h-4 w-4" /> {t('browse.search')}
            </button>
          </div>
          <p className="mt-4 text-center text-xs text-white/70">
            <Link
              href="/search?lookingFor=bride&advanced=1"
              className="inline-flex items-center gap-1.5 font-semibold text-gold-300 hover:text-gold-200 hover:underline hover:underline-offset-2"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t('browse.moreFilters')}
            </Link>
          </p>
        </form>

        {error && (
          <p className="mt-10 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-800">
            {t('browse.loadError')} {error.message}
          </p>
        )}

        {!error && (
          <BrowseGrid matches={matches} isPaid={isPaid} isGuest={isGuest} clearHref="/brides" />
        )}
      </div>
    </section>
  )
}

function parseNum(v?: string): number | null {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : null
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="label-white">{label}</span>
      <div className="mt-2">{children}</div>
    </div>
  )
}

function Select({
  name,
  options,
  defaultValue,
  icon,
  anyLabel,
}: {
  name: string
  options: string[]
  defaultValue?: string
  icon?: React.ReactNode
  anyLabel: string
}) {
  return (
    <div className="relative">
      {icon ? (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">{icon}</span>
      ) : (
        <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-maroon/60" />
      )}
      <select
        name={name}
        defaultValue={defaultValue ?? ''}
        className="w-full appearance-none rounded-full border border-white bg-white py-2.5 pl-10 pr-9 text-sm font-medium text-stone-800 outline-none focus:ring-2 focus:ring-gold-400"
      >
        <option value="">{anyLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
    </div>
  )
}
