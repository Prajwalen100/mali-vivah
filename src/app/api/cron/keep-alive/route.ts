import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'
export const maxDuration = 30 // 30 seconds max duration on Vercel

/**
 * Supabase Keep-Alive Ping Handler
 *
 * Runs automatically every 3 days via Vercel Cron (and external ping/webhook)
 * to prevent Supabase Free Tier from auto-pausing after 7 days of inactivity.
 *
 * Performs active reads on both tables and PostgREST RPC to ensure database
 * connections, pools, and storage stay warm and active.
 */
async function handleKeepAlivePing() {
  const startTime = Date.now()
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      {
        success: false,
        error: 'Supabase credentials not configured in environment variables.',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  try {
    // 1. Active table query to trigger PostgreSQL read transaction
    const { data: profileSample, error: profileError } = await supabase
      .from('profiles')
      .select('id, created_at')
      .limit(1)

    // 2. PostgREST RPC execution to exercise stored procedures
    const { data: rpcSample, error: rpcError } = await supabase.rpc(
      'get_featured_profiles',
      { p_limit: 1 }
    )

    const latencyMs = Date.now() - startTime

    if (profileError && rpcError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Both database queries encountered errors.',
          profileError: profileError.message,
          rpcError: rpcError.message,
          latencyMs,
          timestamp: new Date().toISOString(),
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      status: 'active',
      message: 'Supabase keep-alive ping successful. 7-day inactivity pause counter has been reset.',
      timestamp: new Date().toISOString(),
      latencyMs,
      diagnostics: {
        tableQuery: profileError ? 'error' : 'healthy',
        rpcQuery: rpcError ? 'error' : 'healthy',
        sampleRecordFound: Boolean(profileSample && profileSample.length > 0),
        databaseUrl: supabaseUrl.replace(/^https?:\/\//, '').split('.')[0] + '.supabase.co',
      },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    return NextResponse.json(
      {
        success: false,
        error: message,
        latencyMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return handleKeepAlivePing()
}

export async function POST() {
  return handleKeepAlivePing()
}
