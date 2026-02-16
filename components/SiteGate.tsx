'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { getBrowserSupabaseClient } from '@/lib/supabase/browser'
import { GateScreen } from '@/components/GateScreen'

type GateMode = 'open' | 'down' | 'blocked'

type SiteSettings = {
  gate_mode: GateMode | null
  gate_message: string | null
  maintenance_message?: string | null
}

function getEnv(name: string) {
  return (process.env[name] ?? '').trim()
}

function isGateEnabled() {
  return Boolean(getEnv('NEXT_PUBLIC_SITE_ID') || getEnv('NEXT_PUBLIC_SITE_SLUG'))
}

async function resolveSiteId() {
  const siteId = getEnv('NEXT_PUBLIC_SITE_ID')
  if (siteId) return siteId
  const slug = getEnv('NEXT_PUBLIC_SITE_SLUG')
  if (!slug) return null

  const supabase = getBrowserSupabaseClient()
  const { data, error } = await supabase.from('sites').select('id').eq('slug', slug).single()
  if (error || !data?.id) throw error ?? new Error('Site not found')
  return data.id as string
}

async function getSiteSettings(siteId: string) {
  const supabase = getBrowserSupabaseClient()
  const { data, error } = await supabase
    .from('site_settings')
    .select('gate_mode, gate_message, maintenance_message')
    .eq('site_id', siteId)
    .single()
  if (error) throw error
  return (data ?? null) as SiteSettings | null
}

export function SiteGate(props: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'loading' | 'error' | GateMode>('loading')
  const [message, setMessage] = useState<string | null>(null)
  const [siteId, setSiteId] = useState<string | null>(null)
  const channelRef = useRef<ReturnType<ReturnType<typeof getBrowserSupabaseClient>['channel']> | null>(null)
  const pathname = usePathname()
  const bypass = pathname.startsWith('/dashboard')

  async function load() {
    const enabled = isGateEnabled()
    try {
      setMode('loading')
      if (!enabled) {
        setMode('open')
        setMessage(null)
        setSiteId(null)
        return
      }
      const id = await resolveSiteId()
      if (!id) {
        setMode('open')
        setMessage(null)
        setSiteId(null)
        return
      }
      setSiteId(id)
      const settings = await getSiteSettings(id)
      const m = settings?.gate_message?.trim() || settings?.maintenance_message?.trim() || null
      setMessage(m)
      setMode((settings?.gate_mode ?? 'open') as GateMode)
    } catch {
      if (!enabled) {
        setMode('open')
        setMessage(null)
        return
      }
      setMode('error')
      setMessage('Tidak bisa memuat pengaturan website dari server.')
    }
  }

  useEffect(() => {
    if (bypass) return
    void load()
  }, [bypass])

  useEffect(() => {
    if (bypass) return
    if (!siteId) return
    const supabase = getBrowserSupabaseClient()
    if (channelRef.current) {
      void supabase.removeChannel(channelRef.current)
      channelRef.current = null
    }
    const channel = supabase
      .channel(`site_settings:${siteId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings', filter: `site_id=eq.${siteId}` },
        (payload) => {
          const next = (payload as { new?: Partial<SiteSettings> | null }).new
          if (!next) {
            void load()
            return
          }
          const m = (next.gate_message ?? next.maintenance_message ?? null)?.toString().trim() || null
          setMessage(m)
          const gm = (next.gate_mode ?? 'open') as GateMode
          setMode(gm)
        },
      )
      .subscribe()

    channelRef.current = channel

    return () => {
      void supabase.removeChannel(channel)
      channelRef.current = null
    }
  }, [bypass, siteId])

  if (bypass) return props.children
  if (mode === 'loading') return <GateScreen mode="loading" message={message} onRetry={null} />
  if (mode === 'error') return <GateScreen mode="error" message={message} onRetry={() => void load()} />
  if (mode === 'down' || mode === 'blocked') return <GateScreen mode={mode} message={message} onRetry={() => void load()} />
  return props.children
}
