'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Copy, ExternalLink, Mail, Monitor, Smartphone } from 'lucide-react'

export default function EmailTemplatePreviewPage() {
  const [copied, setCopied] = useState(false)
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop')

  async function handleCopy() {
    try {
      const res = await fetch('/email-templates/confirmation.html')
      const html = await res.text()
      await navigator.clipboard.writeText(html)
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    } catch {
      alert('Could not copy automatically. You can copy the code below.')
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 py-10">
      <div className="container-page max-w-5xl">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700">
              <Mail className="h-4 w-4 text-maroon" /> Supabase Email Template
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon">
              Verification &amp; Welcome Email
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Designed with Mali-vivah.com royal branding, authentic taglines, and trust creatives.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-maroon/20 transition-all hover:bg-maroon-dark active:scale-[0.98]"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied HTML!' : 'Copy HTML for Supabase'}
            </button>

            <a
              href="https://supabase.com/dashboard/project/bfjziadldjjiihtlwtix/auth/templates"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:border-gold-400 hover:text-maroon"
            >
              Open Supabase Dashboard
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Instructions banner */}
        <div className="mt-8 rounded-2xl border border-gold-300/80 bg-amber-50/70 p-5 text-sm text-stone-800">
          <h3 className="font-bold text-amber-950">📋 How to apply this in your Supabase project:</h3>
          <ol className="mt-2.5 list-decimal space-y-1.5 pl-5">
            <li>
              Click the <strong>&ldquo;Copy HTML for Supabase&rdquo;</strong> button above.
            </li>
            <li>
              Open your Supabase project: <a href="https://supabase.com/dashboard/project/bfjziadldjjiihtlwtix/auth/templates" target="_blank" rel="noopener noreferrer" className="font-semibold text-maroon underline">Authentication &rarr; Email Templates &rarr; &ldquo;Confirm signup&rdquo;</a>.
            </li>
            <li>
              Set the <strong>Subject line</strong> to: <code className="rounded bg-white px-2 py-0.5 font-bold text-maroon ring-1 ring-stone-200">Welcome to Mali-vivah.com — Confirm your email address</code>
            </li>
            <li>
              Replace the body with the copied HTML and click <strong>Save Changes</strong>.
            </li>
          </ol>
        </div>

        {/* View mode toggle */}
        <div className="mt-8 flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-xl bg-white p-1 ring-1 ring-stone-200">
            <button
              type="button"
              onClick={() => setViewMode('desktop')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                viewMode === 'desktop' ? 'bg-maroon text-white' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('mobile')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                viewMode === 'mobile' ? 'bg-maroon text-white' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile View (380px)
            </button>
          </div>

          <Link href="/" className="text-xs font-semibold text-maroon hover:underline">
            &larr; Back to Home
          </Link>
        </div>

        {/* Iframe Preview */}
        <div className="mt-4 flex justify-center rounded-2xl border border-stone-200 bg-stone-200/50 p-4 shadow-inner">
          <div
            className={`transition-all duration-300 ${
              viewMode === 'desktop' ? 'w-full max-w-[640px]' : 'w-[390px]'
            }`}
          >
            <iframe
              src="/email-templates/confirmation.html"
              title="Email Preview"
              className="h-[880px] w-full rounded-2xl border border-stone-300 bg-white shadow-xl"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
