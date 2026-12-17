'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import {
  CalendarDays,
  ChevronDown,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
  Sliders,
  Users,
  X,
} from 'lucide-react'
import { useI18n } from '@/lib/i18n/provider'
import { cityOptions } from '@/lib/profile/profile-schema'

const CHIPS = [
  { Icon: ShieldCheck, key: 'home.search.chip1' },
  { Icon: Users, key: 'home.search.chip2' },
  { Icon: HeartHandshake, key: 'home.search.chip3' },
]

export function SearchMatchesSection() {
  const { t } = useI18n()
  const [ageFrom, setAgeFrom] = useState(21)
  const [ageTo, setAgeTo] = useState(29)
  const [selectedCity, setSelectedCity] = useState('')

  return (
    <section className="relative overflow-hidden bg-cream">
      {/* decorative script, upper right */}
      <div aria-hidden className="pointer-events-none absolute right-8 top-6 hidden select-none xl:block">
        <p className="rotate-2 font-script text-4xl leading-[1.3] text-gold-600/30">
          {t('home.hero.script1')}
          <br />
          {t('home.hero.script2')}
        </p>
      </div>

      <div className="container-page relative py-16 sm:py-20">
        {/* heading */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.34em] text-gold-700">
            {t('home.search.kicker')}
          </p>
          <h2 className="mt-4 font-display text-[clamp(1.75rem,8vw,2.25rem)] font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-maroon-deep">{t('home.search.titleA')}</span>{' '}
            <span className="text-gold-600">{t('home.search.titleB')}</span>
          </h2>
        </div>

        {/* search band */}
        <form
          action="/search"
          method="get"
          className="relative mt-9 overflow-visible rounded-[22px] bg-maroon-deep px-4 py-7 shadow-2xl shadow-maroon/30 sm:mt-12 sm:rounded-[28px] sm:px-9 sm:py-9 lg:px-11"
        >
          {/* subtle gold shimmer lines */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px] opacity-40 sm:rounded-[28px]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 8% 0%, rgba(212,160,50,0.25) 0, transparent 30%), radial-gradient(circle at 96% 100%, rgba(212,160,50,0.18) 0, transparent 26%)',
            }}
          />

          <div className="relative">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <span className="font-display text-xl font-bold text-white sm:text-2xl">
                {t('home.search.bandTitle')}
              </span>
              <span className="font-display text-sm italic text-gold-300/90 sm:text-base">
                {t('home.search.tagline')}
              </span>
            </div>

            {/* Hidden fields for age and city to ensure native form submission */}
            <input type="hidden" name="ageFrom" value={ageFrom} />
            <input type="hidden" name="ageTo" value={ageTo} />
            <input type="hidden" name="location" value={selectedCity} />

            <div className="mt-7 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.85fr_1.65fr_auto] lg:items-end">
              {/* Looking for */}
              <div>
                <span className="label-white">{t('home.search.lookingFor')}</span>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:flex">
                  {(['bride', 'groom'] as const).map((value) => (
                    <label key={value} className="block w-full cursor-pointer sm:w-auto">
                      <input
                        type="radio"
                        name="lookingFor"
                        value={value}
                        defaultChecked={value === 'bride'}
                        className="peer sr-only"
                      />
                      <span className="flex w-full items-center justify-center rounded-full border border-white/35 px-5 py-2.5 text-sm font-semibold text-white transition-colors peer-checked:border-white peer-checked:bg-white peer-checked:text-maroon-deep peer-hover:bg-white/10 peer-checked:hover:bg-white">
                        {t(value === 'bride' ? 'home.search.bride' : 'home.search.groom')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Age Range Slider */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="label-white flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-gold-400" />
                    Age Range
                  </span>
                  <span className="rounded-full bg-gold-400/20 px-3 py-0.5 text-xs font-bold tracking-wide text-gold-300 ring-1 ring-gold-400/40">
                    {ageFrom} – {ageTo} Yrs
                  </span>
                </div>
                <div className="mt-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  {/* Dual Slider bar */}
                  <AgeSlider
                    min={18}
                    max={60}
                    valFrom={ageFrom}
                    valTo={ageTo}
                    onChange={(from, to) => {
                      setAgeFrom(from)
                      setAgeTo(to)
                    }}
                  />
                  {/* Quick preset badges */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-y-2 text-[11px] font-medium text-white/60">
                    <span className="hidden xs:inline">18 Yrs</span>
                    <div className="flex flex-1 flex-wrap justify-center gap-1.5">
                      {[
                        { label: '21-26', from: 21, to: 26 },
                        { label: '25-30', from: 25, to: 30 },
                        { label: '28-35', from: 28, to: 35 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setAgeFrom(preset.from)
                            setAgeTo(preset.to)
                          }}
                          className={`rounded-full px-2.5 py-1 transition-colors ${
                            ageFrom === preset.from && ageTo === preset.to
                              ? 'bg-gold-400 font-bold text-maroon-deep'
                              : 'bg-white/10 text-white/80 hover:bg-white/20'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                    <span className="hidden xs:inline">60 Yrs</span>
                  </div>
                </div>
              </div>

              {/* City Combobox with all Indian cities */}
              <div>
                <span className="label-white flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-gold-400" />
                  City / Location
                </span>
                <div className="mt-2.5">
                  <CityCombobox
                    selected={selectedCity}
                    onSelect={setSelectedCity}
                    placeholder="Search all cities in India..."
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="sm:col-span-2 lg:col-span-1">
                <button
                  type="submit"
                  className="group inline-flex h-[46px] w-full items-center justify-center gap-2.5 rounded-full bg-gold-400 px-7 text-sm font-bold text-maroon-deep shadow-lg shadow-black/20 transition-all hover:bg-gold-300 active:scale-[0.98] lg:w-auto"
                >
                  <Search className="h-4 w-4" aria-hidden />
                  {t('home.search.submit')}
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* trust chips */}
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3.5 sm:mt-9 sm:gap-x-8 sm:gap-y-4">
          {CHIPS.map(({ Icon, key }) => (
            <li key={key} className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm ring-1 ring-stone-200/70">
                <Icon className="h-4 w-4 text-maroon" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-stone-800">{t(key)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/**
 * Interactive Dual Range Slider for Age
 */
function AgeSlider({
  min,
  max,
  valFrom,
  valTo,
  onChange,
}: {
  min: number
  max: number
  valFrom: number
  valTo: number
  onChange: (from: number, to: number) => void
}) {
  const range = max - min
  const leftPercent = Math.max(0, Math.min(100, ((valFrom - min) / range) * 100))
  const rightPercent = Math.max(0, Math.min(100, ((valTo - min) / range) * 100))

  return (
    <div className="relative flex h-6 w-full items-center">
      {/* Background Track */}
      <div className="absolute h-2 w-full rounded-full bg-white/25" />

      {/* Active Gold Highlight Track */}
      <div
        className="absolute h-2 rounded-full bg-gradient-to-r from-gold-400 to-amber-300 shadow-sm"
        style={{
          left: `${leftPercent}%`,
          width: `${rightPercent - leftPercent}%`,
        }}
      />

      {/* Invisible Range Input for Min Age */}
      <input
        type="range"
        min={min}
        max={max}
        value={valFrom}
        onChange={(e) => {
          const next = Math.min(Number(e.target.value), valTo - 1)
          onChange(next, valTo)
        }}
        className="pointer-events-auto absolute z-20 w-full appearance-none bg-transparent opacity-0 cursor-pointer"
        style={{ height: '24px' }}
        aria-label="Minimum Age"
      />

      {/* Invisible Range Input for Max Age */}
      <input
        type="range"
        min={min}
        max={max}
        value={valTo}
        onChange={(e) => {
          const next = Math.max(Number(e.target.value), valFrom + 1)
          onChange(valFrom, next)
        }}
        className="pointer-events-auto absolute z-20 w-full appearance-none bg-transparent opacity-0 cursor-pointer"
        style={{ height: '24px' }}
        aria-label="Maximum Age"
      />

      {/* Visual Min Thumb */}
      <div
        className="pointer-events-none absolute -translate-x-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-gold-400 transition-transform"
        style={{ left: `${leftPercent}%` }}
      >
        <span className="h-2 w-2 rounded-full bg-maroon-deep" />
      </div>

      {/* Visual Max Thumb */}
      <div
        className="pointer-events-none absolute -translate-x-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-gold-400 transition-transform"
        style={{ left: `${rightPercent}%` }}
      >
        <span className="h-2 w-2 rounded-full bg-maroon-deep" />
      </div>
    </div>
  )
}

/**
 * Searchable City Combobox with 120+ Indian Cities and Smooth Scroll
 */
function CityCombobox({
  selected,
  onSelect,
  placeholder,
}: {
  selected: string
  onSelect: (city: string) => void
  placeholder: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Filter cities based on typed query
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cityOptions
    return cityOptions.filter((c) => c.toLowerCase().includes(q))
  }, [query])

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`relative flex items-center rounded-full border bg-white transition-all ${
          open ? 'border-gold-400 ring-2 ring-gold-400/50' : 'border-white'
        }`}
      >
        <MapPin className="pointer-events-none absolute left-3.5 h-4 w-4 text-maroon/70" />
        <input
          ref={inputRef}
          type="text"
          value={open ? query : selected || query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!open) setOpen(true)
          }}
          onFocus={() => {
            setOpen(true)
            setQuery('')
          }}
          placeholder={selected || placeholder}
          className="h-[46px] w-full rounded-full bg-transparent pl-10 pr-16 text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:outline-none"
        />

        <div className="absolute right-3 flex items-center gap-1">
          {selected && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelect('')
                setQuery('')
                inputRef.current?.focus()
              }}
              className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
              aria-label="Clear city selection"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="p-1 text-stone-400 hover:text-stone-600"
            aria-label="Toggle city list"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Floating Dropdown with Smooth Scroll */}
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 max-h-64 w-full overflow-hidden rounded-2xl border border-stone-200 bg-white p-1.5 shadow-2xl ring-1 ring-black/5 animate-in fade-in-50 zoom-in-95">
          <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100">
            {filtered.length} Cities in India
          </div>
          <ul className="max-h-52 overflow-y-auto scroll-smooth py-1">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-center text-xs text-stone-500">
                No city matched &ldquo;{query}&rdquo;
                <button
                  type="button"
                  onClick={() => {
                    onSelect(query)
                    setOpen(false)
                  }}
                  className="mt-1 block w-full text-center text-xs font-semibold text-maroon hover:underline"
                >
                  Use &ldquo;{query}&rdquo; anyway
                </button>
              </li>
            ) : (
              filtered.map((city) => {
                const isSelected = selected === city
                return (
                  <li key={city}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(city)
                        setQuery('')
                        setOpen(false)
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm transition-colors ${
                        isSelected
                          ? 'bg-maroon text-white font-semibold'
                          : 'text-stone-700 hover:bg-gold-50 hover:text-maroon'
                      }`}
                    >
                      <span>{city}</span>
                      {isSelected && (
                        <span className="text-xs font-bold text-gold-300">✓</span>
                      )}
                    </button>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
