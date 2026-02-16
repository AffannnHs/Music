'use client'

import { useEffect, useState } from 'react'
import type { Profile } from '@/lib/types'

export default function AdminUsersPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [users, setUsers] = useState<Profile[]>([])
  const [error, setError] = useState('')

  async function load() {
    const res = await fetch('/api/admin/users', { method: 'GET' })
    const data = (await res.json().catch(() => null)) as { users?: Profile[] } | null
    setUsers(data?.users ?? [])
  }

  useEffect(() => {
    void load()
  }, [])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const txt = await res.text().catch(() => '')
      setError(txt || 'Gagal membuat user')
      return
    }

    setEmail('')
    setPassword('')
    void load()
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card p-4 backdrop-blur">
        <div className="text-lg font-semibold text-foreground">Create User</div>
        <div className="mt-1 text-sm text-muted">Buat akun user baru (role default user).</div>

        <form onSubmit={onCreate} className="mt-4 space-y-3">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="h-11 w-full rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35"
            required
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            type="password"
            className="h-11 w-full rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35"
            required
          />
          {error ? <div className="text-xs text-red-300">{error}</div> : null}
          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-[color:#04110A] transition hover:brightness-110"
          >
            Create
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 backdrop-blur">
        <div className="text-lg font-semibold text-foreground">Users</div>
        <div className="mt-4 space-y-2">
          {users.length ? (
            users.map((u) => (
              <div key={u.id} className="rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-3">
                <div className="text-sm font-semibold text-foreground">{u.email}</div>
                <div className="mt-1 text-xs text-muted">{u.role}</div>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted">Belum ada data.</div>
          )}
        </div>
      </div>
    </div>
  )
}
