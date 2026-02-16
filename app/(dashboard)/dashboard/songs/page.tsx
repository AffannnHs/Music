'use client'

import { useEffect, useState } from 'react'
import type { Song } from '@/lib/types'

export default function AdminSongsPage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    const res = await fetch('/api/songs')
    const data = (await res.json().catch(() => null)) as { songs?: Song[] } | null
    setSongs(data?.songs ?? [])
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function onEdit(song: Song) {
    const title = window.prompt('Title', song.title) ?? song.title
    const artist = window.prompt('Artist', song.artist ?? '')
    const res = await fetch(`/api/songs/${song.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, artist: artist || null }),
    })
    if (res.ok) void refresh()
  }

  async function onDelete(song: Song) {
    const ok = window.confirm(`Hapus lagu: ${song.title}?`)
    if (!ok) return
    const res = await fetch(`/api/songs/${song.id}`, { method: 'DELETE' })
    if (res.ok) void refresh()
  }

  return (
    <div>
      <div className="mb-4">
        <div className="text-lg font-semibold text-foreground">Manage Songs</div>
        <div className="mt-1 text-sm text-muted">Edit metadata atau hapus lagu.</div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card backdrop-blur">
        <div className="grid grid-cols-12 gap-3 border-b border-border px-4 py-3 text-xs text-muted">
          <div className="col-span-6">Title</div>
          <div className="col-span-4">Artist</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {loading ? (
          <div className="p-4 text-sm text-muted">Loading…</div>
        ) : songs.length ? (
          songs.map((s) => (
            <div key={s.id} className="grid grid-cols-12 gap-3 border-b border-border px-4 py-3 last:border-b-0">
              <div className="col-span-6 truncate text-sm text-foreground">{s.title}</div>
              <div className="col-span-4 truncate text-sm text-muted">{s.artist || '-'}</div>
              <div className="col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(s)}
                  className="rounded-lg border border-border bg-[color:rgba(2,6,23,0.35)] px-2 py-1 text-xs text-foreground transition hover:border-primary/30"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(s)}
                  className="rounded-lg border border-border bg-[color:rgba(2,6,23,0.35)] px-2 py-1 text-xs text-red-200 transition hover:border-red-300/50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-4 text-sm text-muted">Belum ada lagu.</div>
        )}
      </div>
    </div>
  )
}
