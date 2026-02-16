'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { Role } from '@/lib/types'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    let res: Response
    try {
      res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
    } catch {
      setError('Gagal terhubung ke server. Pastikan dev server berjalan lalu coba lagi.')
      setLoading(false)
      return
    }

    if (!res.ok) {
      const txt = await res.text().catch(() => '')
      setError(txt || 'Login gagal')
      setLoading(false)
      return
    }

    const me = await fetch('/api/auth/user', { cache: 'no-store' }).catch(() => null)
    if (me?.ok) {
      const data = (await me.json().catch(() => null)) as { role?: Role | null } | null
      if (data?.role === 'super_admin') {
        window.location.href = '/dashboard'
        return
      }
    }

    window.location.href = '/'
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 backdrop-blur">
        <div className="mb-5">
          <div className="text-sm font-semibold text-foreground">Login</div>
          <div className="mt-1 text-xs text-muted">Masuk untuk streaming MP3 dan download MP4.</div>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="h-11 w-full rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="h-11 w-full rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35"
            required
          />

          {error ? <div className="text-xs text-red-300">{error}</div> : null}

          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-[color:#04110A] transition disabled:opacity-60 hover:brightness-110"
          >
            {loading ? 'Loading…' : 'Login'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-muted">
          Belum punya akun?{' '}
          <Link href="/register" className="text-primary hover:underline">
            Register
          </Link>
        </div>
      </div>
    </div>
  )
}
