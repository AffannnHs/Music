'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Password tidak sama')
      return
    }

    setLoading(true)

    let res: Response
    try {
      res = await fetch('/api/auth/register', {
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
      setError(txt || 'Register gagal')
      setLoading(false)
      return
    }

    window.location.href = '/'
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 backdrop-blur">
        <div className="mb-5">
          <div className="text-sm font-semibold text-foreground">Register</div>
          <div className="mt-1 text-xs text-muted">Akun pertama otomatis menjadi Super Admin.</div>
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
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm password"
            className="h-11 w-full rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35"
            required
          />

          {error ? <div className="text-xs text-red-300">{error}</div> : null}

          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-[color:#04110A] transition disabled:opacity-60 hover:brightness-110"
          >
            {loading ? 'Loading…' : 'Register'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-muted">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-primary hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  )
}
