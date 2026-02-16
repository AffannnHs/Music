'use client'

import Link from 'next/link'
import { ChevronRight, LogOut, Shield, User } from 'lucide-react'
import { APP_NAME } from '@/lib/config'
import { useEffect, useState } from 'react'
import type { Role } from '@/lib/types'

export function Navbar(props: { variant: 'user' | 'admin' }) {
  const [role, setRole] = useState<Role | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const res = await fetch('/api/auth/user', { cache: 'no-store' }).catch(() => null)
      if (!res || !res.ok) return
      const data = (await res.json().catch(() => null)) as { role?: Role | null } | null
      if (!cancelled) setRole(data?.role ?? null)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function onLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-[color:rgba(11,15,20,0.72)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href={props.variant === 'admin' ? '/dashboard' : '/'} className="af-icon-pop group flex items-center gap-2">
          <div className="relative h-8 w-8 overflow-hidden rounded-lg bg-primary/15 ring-1 ring-primary/35">
            <div className="absolute inset-0 af-badge-glow bg-gradient-to-br from-primary/20 via-transparent to-[color:rgba(34,211,238,0.18)]" />
          </div>
          <div className="text-sm font-semibold tracking-wide text-foreground">{APP_NAME}</div>
          <ChevronRight className="af-icon hidden h-4 w-4 text-muted opacity-0 transition group-hover:opacity-100 sm:block" />
        </Link>

        <div className="flex items-center gap-2">
          {props.variant !== 'admin' ? (
            <Link
              href="/playlists"
              className="af-icon-pop hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition hover:border-primary/35 hover:bg-white/10 sm:inline-flex"
            >
              <span className="af-icon">Playlists</span>
            </Link>
          ) : null}

          {props.variant === 'admin' || role === 'super_admin' ? (
            <Link
              href="/dashboard"
              className="af-icon-pop hidden items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs text-foreground transition hover:border-primary/35 hover:bg-primary/15 sm:flex"
            >
              <Shield className="af-icon h-4 w-4 text-primary" />
              <span>Super Admin</span>
            </Link>
          ) : (
            <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted sm:flex">
              <User className="h-4 w-4 text-muted" />
              <span>User</span>
            </div>
          )}

          {role === 'super_admin' && props.variant !== 'admin' ? (
            <Link
              href="/dashboard/upload"
              className="af-icon-pop hidden rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition hover:border-primary/35 hover:bg-white/10 sm:inline-flex"
            >
              Upload
            </Link>
          ) : null}
          <button
            type="button"
            onClick={onLogout}
            className="af-icon-pop af-press inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition hover:border-primary/35 hover:bg-white/10"
          >
            <LogOut className="af-icon h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}
