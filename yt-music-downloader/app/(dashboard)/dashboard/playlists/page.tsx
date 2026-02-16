'use client'

import { useEffect, useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import type { Playlist, Song } from '@/lib/types'

export default function AdminPlaylistsPage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [name, setName] = useState('')
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const selectedIds = useMemo(() => Object.entries(selected).filter(([, v]) => v).map(([k]) => k), [selected])

  async function load() {
    setLoading(true)
    setActionError(null)
    const [sRes, pRes] = await Promise.all([
      fetch('/api/songs', { method: 'GET' }).catch(() => null),
      fetch('/api/playlists', { method: 'GET' }).catch(() => null),
    ])
    if (!sRes?.ok || !pRes?.ok) {
      setSongs([])
      setPlaylists([])
      setLoading(false)
      setActionError('Gagal memuat data. Coba refresh halaman.')
      return
    }
    const s = (await sRes.json().catch(() => null)) as { songs?: Song[] } | null
    const p = (await pRes.json().catch(() => null)) as { playlists?: Playlist[] } | null
    setSongs(s?.songs ?? [])
    setPlaylists(p?.playlists ?? [])
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    setActionError(null)
    const res = await fetch('/api/playlists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, songIds: selectedIds }),
    })
    if (res.ok) {
      setName('')
      setSelected({})
      void load()
      return
    }
    const text = await res.text().catch(() => '')
    setActionError(text || 'Gagal membuat playlist.')
  }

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
      setActionError(text || 'Gagal menghapus playlist.')
      setDeletingId(null)
      return
    }
    setDeletingId(null)
    void load()
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card p-4 backdrop-blur">
        <div className="text-lg font-semibold text-foreground">Create Playlist</div>
        <div className="mt-1 text-sm text-muted">Pilih lagu lalu simpan playlist.</div>

        {actionError ? (
          <div className="mt-4 rounded-2xl border border-red-300/30 bg-[color:rgba(127,29,29,0.25)] px-4 py-3 text-sm text-red-100">
            {actionError}
          </div>
        ) : null}

        <form onSubmit={onCreate} className="mt-4 space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama playlist"
            className="h-11 w-full rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35"
          />
          <div className="max-h-72 overflow-auto rounded-xl border border-border bg-[color:rgba(2,6,23,0.25)] p-2">
            {songs.map((s) => (
              <label key={s.id} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-foreground hover:bg-white/5">
                <input
                  type="checkbox"
                  checked={Boolean(selected[s.id])}
                  onChange={(e) => setSelected((cur) => ({ ...cur, [s.id]: e.target.checked }))}
                  className="accent-primary"
                />
                <span className="truncate">{s.title}</span>
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={!name.trim() || selectedIds.length === 0}
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-[color:#04110A] transition disabled:opacity-60 hover:brightness-110"
          >
            Create
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 backdrop-blur">
        <div className="text-lg font-semibold text-foreground">Playlists</div>
        <div className="mt-4 space-y-2">
          {loading ? (
            <div className="text-sm text-muted">Loading…</div>
          ) : playlists.length ? (
            playlists.map((p) => (
              <div key={p.id} className="rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-foreground">{p.name}</div>
                    <div className="mt-1 text-xs text-muted">{p.song_ids.length} lagu</div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Hapus playlist ${p.name}`}
                    disabled={deletingId === p.id}
                    onClick={() => void onDelete(p)}
                    className="af-press inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] text-foreground transition hover:border-red-300/40 hover:text-red-200 disabled:opacity-60"
                  >
                    <Trash2 className="af-icon h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted">Belum ada playlist.</div>
          )}
        </div>
      </div>
    </div>
  )
}
