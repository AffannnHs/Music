'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Song } from '@/lib/types'
import { SongCard } from '@/components/SongCard'
import { usePlayerStore } from '@/lib/player/store'

export default function UserHomePage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const setQueue = usePlayerStore((s) => s.setQueue)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const res = await fetch('/api/songs', { method: 'GET' })
      const data = (await res.json().catch(() => null)) as { songs?: Song[] } | null
      if (cancelled) return
      const list = data?.songs ?? []
      setSongs(list)
      setQueue(list)
      setLoading(false)
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [setQueue])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return songs
    return songs.filter((s) => s.title.toLowerCase().includes(q))
  }, [songs, query])

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-lg font-semibold text-foreground">Browse Music</div>
          <div className="mt-1 text-sm text-muted">Klik kartu untuk play. Search by title.</div>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title…"
          className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35 sm:w-80"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted">
          Belum ada lagu. Jika kamu Super Admin, mulai dengan
          <a href="/dashboard/upload" className="ml-1 text-primary underline">upload dari YouTube → MP3</a>.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      )}
    </main>
  )
}
