import Link from 'next/link'
import { AlertTriangle, Eye, EyeOff, Lock } from 'lucide-react'
import type { VisibilityReason } from '@/lib/supabase/database.types'

/** Shared shell: icon chip, copy column, and a CTA that never floats mid-air. */
function BannerShell({
  tone,
  icon,
  title,
  children,
  cta,
  className = '',
}: {
  tone: 'positive' | 'locked' | 'todo'
  icon: React.ReactNode
  title: string
  children?: React.ReactNode
  cta?: { href: string; label: string } | null
  className?: string
}) {
  const tones = {
    positive: {
      box: 'border-emerald-200 bg-emerald-50 text-emerald-900',
      chip: 'bg-emerald-100 text-emerald-700',
      button: 'bg-emerald-700 hover:bg-emerald-800',
    },
    locked: {
      box: 'border-gold-400/60 bg-gold-100/60 text-maroon-deep',
      chip: 'bg-gold-300/60 text-maroon-deep',
      button: 'bg-maroon hover:bg-maroon-dark',
    },
    todo: {
      box: 'border-amber-300 bg-amber-50 text-amber-900',
      chip: 'bg-amber-200/70 text-amber-800',
      button: 'bg-maroon hover:bg-maroon-dark',
    },
  }[tone]

  return (
    <div
      className={`mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start sm:gap-4 sm:p-5 ${tones.box} ${className}`}
    >
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${tones.chip}`}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-bold leading-snug">{title}</p>
        {children}
      </div>
      {cta && (
        <Link
          href={cta.href}
          className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-bold text-white transition-colors sm:self-center ${tones.button}`}
        >
          {cta.label}
        </Link>
      )}
    </div>
  )
}

/**
 * The single source of truth banner on the dashboard: renders exactly what
 * profile_visibility_reason() says — never a rosy guess. Free and expired
 * members ALWAYS see the locked PRD copy + packages CTA here.
 */
export function VisibilityBanner({
  visibility,
  published = false,
  className = '',
}: {
  visibility: VisibilityReason
  /** When the member just finished the wizard (softens tone, not facts). */
  published?: boolean
  className?: string
}) {
  if (visibility.is_public) {
    return (
      <BannerShell
        tone="positive"
        icon={<Eye className="h-[18px] w-[18px]" />}
        title={visibility.headline}
        className={className}
      >
        <p className="mt-0.5 text-[13px] leading-relaxed text-emerald-900/85">{visibility.detail}</p>
      </BannerShell>
    )
  }

  const locked = visibility.reason === 'membership_required' || visibility.reason === 'membership_expired'
  const cta = visibility.cta

  if (locked) {
    return (
      <BannerShell
        tone="locked"
        icon={<Lock className="h-4 w-4" />}
        title={visibility.headline}
        cta={cta}
        className={className}
      >
        <p className="mt-0.5 text-[13px] leading-relaxed text-maroon-deep/85">{visibility.detail}</p>
        {visibility.reason === 'membership_expired' && visibility.expired_at && (
          <p className="mt-1 text-xs text-maroon-deep/70">
            Your membership ended on{' '}
            {new Date(visibility.expired_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
            .
          </p>
        )}
      </BannerShell>
    )
  }

  const missing = visibility.missing ?? []

  return (
    <BannerShell
      tone="todo"
      icon={
        visibility.reason === 'not_published' ? (
          <EyeOff className="h-[18px] w-[18px]" />
        ) : (
          <AlertTriangle className="h-[18px] w-[18px]" />
        )
      }
      title={published ? 'Profile saved, one more step to go live' : visibility.headline}
      cta={cta}
      className={className}
    >
      <p className="mt-0.5 text-[13px] leading-relaxed text-amber-900/85">{visibility.detail}</p>
      {missing.length > 0 && (
        <>
          <p className="mt-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-900/65">
            Still needed · {missing.length}
          </p>
          {/* Chips read far faster than a tall bullet list, and keep the box short. */}
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {missing.map((m) => (
              <li
                key={m}
                className="rounded-full border border-amber-300 bg-white/70 px-2.5 py-1 text-[12px] font-semibold text-amber-900 first-letter:uppercase"
              >
                {m}
              </li>
            ))}
          </ul>
        </>
      )}
    </BannerShell>
  )
}
