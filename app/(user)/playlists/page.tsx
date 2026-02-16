'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import type { Playlist, Role, Song } from '@/lib/types'
import { BeatBadge } from '@/components/BeatBadge'

export default function UserPlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<Role | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setLoadError(null)
      const [pRes, sRes, uRes] = await Promise.all([
        fetch('/api/playlists', { method: 'GET' }).catch(() => null),
        fetch('/api/songs', { method: 'GET' }).catch(() => null),
        fetch('/api/auth/user', { method: 'GET' }).catch(() => null),
      ])

      if (!pRes?.ok) {
        if (cancelled) return
        if (pRes?.status === 401) setLoadError('Kamu harus login untuk melihat playlists.')
        else if (pRes?.status === 403) setLoadError('Akun ini tidak punya izin untuk melihat playlists.')
        else setLoadError('Gagal memuat playlists. Coba refresh halaman.')
        setPlaylists([])
        setSongs([])
        setLoading(false)
        return
      }

      const pJson = (await pRes?.json().catch(() => null)) as { playlists?: Playlist[] } | null
      const sJson = (await sRes?.json().catch(() => null)) as { songs?: Song[] } | null
      const uJson = (await uRes?.json().catch(() => null)) as { user?: { id: string } | null; role?: Role | null } | null

      if (cancelled) return
      setPlaylists(pJson?.playlists ?? [])
      setSongs(sJson?.songs ?? [])
      setRole(uJson?.role ?? null)
      setUserId(uJson?.user?.id ?? null)
      setLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [])

  async function onDelete(p: Playlist) {
    const ok = window.confirm(`Hapus playlist: ${p.name}?`)
    if (!ok) return
    setActionError(null)
    setDeletingId(p.id)
    const res = await fetch(`/api/playlists/${p.id}`, { method: 'DELETE' }).catch(() => null)
    if (!res) {
      setActionError('Gagal menghubungi server. Coba lagi.')
      setDeletingId(null)
      return
    }
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      if (res.status === 401) setActionError('Kamu harus login untuk menghapus playlist.')
      else if (res.status === 403) setActionError('Akun ini tidak punya izin menghapus playlist.')
      else setActionError(text || 'Gagal menghapus playlist. Coba lagi.')
      setDeletingId(null)
      return
    }
    setPlaylists((cur) => cur.filter((x) => x.id !== p.id))
    setDeletingId(null)
  }

  const songIndex = useMemo(() => {
    const m = new Map<string, Song>()
    for (const s of songs) m.set(s.id, s)
    return m
  }, [songs])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return playlists
    return playlists.filter((p) => p.name.toLowerCase().includes(q))
  }, [playlists, query])

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-lg font-semibold text-foreground">Playlists</div>
          <div className="mt-1 text-sm text-muted">Koleksi playlist yang sudah dibuat di dashboard.</div>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search playlist…"
          className="h-11 w-full rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35 sm:w-80"
        />
      </div>

      {actionError ? (
        <div className="mb-4 rounded-2xl border border-red-300/30 bg-[color:rgba(127,29,29,0.25)] px-4 py-3 text-sm text-red-100">
          {actionError}
        </div>
      ) : null}

      {loadError ? (
        <div className="mb-4 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted">{loadError}</div>
      ) : null}

      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const firstSongId = p.song_ids[0]
            const firstSong = firstSongId ? songIndex.get(firstSongId) : undefined

            return (
              <Link
                key={p.id}
                href={`/playlists/${p.id}`}
                className="af-surface af-hoverlift af-press relative rounded-2xl border border-border bg-card p-4 transition hover:border-primary/35 hover:bg-white/10"
              >
                {p.song_ids.length ? (
                  <div className="pointer-events-none absolute bottom-3 right-3 opacity-90">
                    <BeatBadge className="h-10 w-20" />
                  </div>
                ) : null}
                {role === 'super_admin' || (userId && userId === p.created_by) ? (
                  <button
                    type="button"
                    aria-label={`Hapus playlist ${p.name}`}
                    disabled={deletingId === p.id}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      void onDelete(p)
                    }}
                    className="af-press absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] text-foreground transition hover:border-red-300/40 hover:text-red-200 disabled:opacity-60"
                  >
                    <Trash2 className="af-icon h-4 w-4" />
                  </button>
                ) : null}
                <div className="text-sm font-semibold text-foreground">{p.name}</div>
                <div className="mt-1 text-xs text-muted">{p.song_ids.length} lagu</div>
                {firstSong ? (
                  <div className="mt-3 text-xs text-muted">Mulai dari: {firstSong.title}</div>
                ) : null}
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted">Belum ada playlist.</div>
      )}
    </main>
  )
}
