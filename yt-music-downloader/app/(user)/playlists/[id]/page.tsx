'use client'

import Image from 'next/image'
import { ArrowLeft, CircleAlert, Download, ListMusic, Play, RefreshCw, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { Playlist, Role, Song } from '@/lib/types'
import { usePlayerStore } from '@/lib/player/store'
import { BeatBadge } from '@/components/BeatBadge'

function formatDateId(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(d)
}

async function downloadMp4(song: Song) {
  const resolution = window.prompt('Resolusi MP4? (360/480/720/1080)', '720')
  const r = Number(resolution)
  if (![360, 480, 720, 1080].includes(r)) return

  const res = await fetch('/api/download/mp4', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ youtubeUrl: song.youtube_url, resolution: r }),
  })

  if (!res.ok) return
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${song.title}.mp4`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function PlaylistDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const playlistId = params.id

  const [playlist, setPlaylist] = useState<Playlist | null>(null)
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [role, setRole] = useState<Role | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const setQueue = usePlayerStore((s) => s.setQueue)
  const playSong = usePlayerStore((s) => s.playSong)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      const [pRes, sRes, uRes] = await Promise.all([
        fetch('/api/playlists', { method: 'GET' }).catch(() => null),
        fetch('/api/songs', { method: 'GET' }).catch(() => null),
        fetch('/api/auth/user', { method: 'GET' }).catch(() => null),
      ])

      if (!pRes?.ok || !sRes?.ok) {
        if (cancelled) return
        setPlaylist(null)
        setSongs([])
        setQueue([])
        if (pRes?.status === 401) setError('Kamu harus login untuk melihat playlist ini.')
        else if (pRes?.status === 403) setError('Akun ini tidak punya izin untuk melihat playlist ini.')
        else setError('Gagal memuat data. Periksa koneksi lalu coba lagi.')
        setLoading(false)
        return
      }

      const pJson = (await pRes?.json().catch(() => null)) as { playlists?: Playlist[] } | null
      const sJson = (await sRes?.json().catch(() => null)) as { songs?: Song[] } | null
      const uJson = (await uRes?.json().catch(() => null)) as { user?: { id: string } | null; role?: Role | null } | null

      const pl = (pJson?.playlists ?? []).find((p) => p.id === playlistId) ?? null
      const allSongs = sJson?.songs ?? []
      const songIndex = new Map(allSongs.map((s) => [s.id, s] as const))
      const list = pl ? pl.song_ids.map((id) => songIndex.get(id)).filter(Boolean) : []

      if (cancelled) return
      setPlaylist(pl)
      setSongs(list as Song[])
      setQueue(list as Song[])
      setRole(uJson?.role ?? null)
      setUserId(uJson?.user?.id ?? null)
      setLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [playlistId, reloadKey, setQueue])

  async function onDeletePlaylist() {
    if (!playlist) return
    const ok = window.confirm(`Hapus playlist: ${playlist.name}?`)
    if (!ok) return
    setActionError(null)
    setDeleting(true)
    const res = await fetch(`/api/playlists/${playlist.id}`, { method: 'DELETE' }).catch(() => null)
    if (!res) {
      setActionError('Gagal menghubungi server. Coba lagi.')
      setDeleting(false)
      return
    }
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      if (res.status === 401) setActionError('Kamu harus login untuk menghapus playlist.')
      else if (res.status === 403) setActionError('Akun ini tidak punya izin menghapus playlist.')
      else setActionError(text || 'Gagal menghapus playlist. Coba lagi.')
      setDeleting(false)
      return
    }
    setDeleting(false)
    router.push('/playlists')
  }

  const canPlay = useMemo(() => songs.length > 0, [songs.length])
  const coverUrl = useMemo(() => {
    return songs.find((s) => !!s.thumbnail_url)?.thumbnail_url ?? null
  }, [songs])
  const createdAt = useMemo(() => (playlist ? formatDateId(playlist.created_at) : null), [playlist])

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/playlists')}
            className="af-press inline-flex items-center gap-2 rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-2 text-sm text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
          >
            <ArrowLeft className="af-icon h-4 w-4" />
            <span>Kembali</span>
          </button>
          <div className="hidden sm:block text-xs text-muted">
            <span className="text-muted">Playlists</span>
            <span className="px-2">/</span>
            <span className="text-foreground/90">{loading ? 'Memuat…' : playlist?.name ?? 'Detail'}</span>
          </div>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          {role === 'super_admin' || (playlist && userId && userId === playlist.created_by) ? (
            <button
              type="button"
              disabled={!playlist || loading || !!error || deleting}
              onClick={() => void onDeletePlaylist()}
              className="af-press inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-4 text-sm font-semibold text-red-200 transition hover:border-red-300/40 disabled:opacity-60 sm:flex-none"
            >
              <Trash2 className="af-icon h-4 w-4" />
              <span>Hapus</span>
            </button>
          ) : null}
          <button
            type="button"
            disabled={!canPlay || loading || !!error}
            onClick={() => {
              if (!songs.length) return
              playSong(songs[0])
            }}
            className="af-press inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-[color:#04110A] transition disabled:opacity-60 hover:brightness-110 sm:flex-none"
          >
            <Play className="af-icon h-4 w-4" />
            <span>Putar Semua</span>
          </button>
        </div>
      </div>

      {actionError ? (
        <div className="mb-4 rounded-2xl border border-red-300/30 bg-[color:rgba(127,29,29,0.25)] px-4 py-3 text-sm text-red-100">
          {actionError}
        </div>
      ) : null}

      <div className="af-surface overflow-hidden rounded-3xl border border-border bg-card p-4 backdrop-blur sm:p-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-4">
              <div className="aspect-square w-full animate-pulse rounded-2xl border border-border bg-[color:rgba(2,6,23,0.35)]" />
            </div>
            <div className="sm:col-span-8">
              <div className="h-3 w-20 animate-pulse rounded bg-white/10" />
              <div className="mt-3 h-8 w-3/4 animate-pulse rounded bg-white/10" />
              <div className="mt-3 h-4 w-5/6 animate-pulse rounded bg-white/10" />
              <div className="mt-4 flex flex-wrap gap-2">
                <div className="h-7 w-24 animate-pulse rounded-full bg-white/10" />
                <div className="h-7 w-32 animate-pulse rounded-full bg-white/10" />
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-[color:rgba(2,6,23,0.35)]">
                <CircleAlert className="h-5 w-5 text-primary" />
              </span>
              <div>
                <div className="text-lg font-semibold text-foreground">Gagal memuat playlist</div>
                <div className="mt-1 text-sm text-muted">{error}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="af-press inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-[color:#04110A] transition hover:brightness-110"
              >
                <RefreshCw className="af-icon h-4 w-4" />
                <span>Coba lagi</span>
              </button>
              <button
                type="button"
                onClick={() => router.push('/playlists')}
                className="af-press inline-flex items-center justify-center rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-4 py-2 text-sm text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
              >
                Kembali
              </button>
            </div>
          </div>
        ) : playlist ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-[color:rgba(2,6,23,0.35)]">
                {coverUrl ? (
                  <Image
                    src={coverUrl}
                    alt={playlist.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 90vw, 320px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/25 via-cyan-400/10 to-transparent">
                    <ListMusic className="h-10 w-10 text-foreground/80" />
                  </div>
                )}
                {songs.length ? (
                  <div className="pointer-events-none absolute left-3 top-3 opacity-90">
                    <BeatBadge className="h-10 w-20" />
                  </div>
                ) : null}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
              </div>
            </div>
            <div className="sm:col-span-8">
              <div className="text-xs font-medium text-muted">Playlist</div>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {playlist.name}
              </h1>
              <div className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
                Koleksi lagu yang kamu simpan di playlist ini.
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-1 text-xs text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{songs.length} lagu</span>
                </span>
                {createdAt ? (
                  <span className="inline-flex items-center rounded-full border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-1 text-xs text-muted">
                    Dibuat {createdAt}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-[color:rgba(2,6,23,0.35)]">
              <ListMusic className="h-6 w-6 text-foreground/80" />
            </span>
            <div className="text-lg font-semibold text-foreground">Playlist tidak ditemukan</div>
            <div className="max-w-md text-sm text-muted">
              Playlist ini mungkin sudah dihapus atau kamu membuka tautan yang tidak valid.
            </div>
            <button
              type="button"
              onClick={() => router.push('/playlists')}
              className="af-press mt-2 inline-flex items-center justify-center rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-4 py-2 text-sm text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
            >
              Kembali ke Playlists
            </button>
          </div>
        )}
      </div>

      <section className="mt-6">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-base font-semibold text-foreground">Daftar Lagu</div>
            <div className="mt-1 text-sm text-muted">
              {loading ? 'Memuat daftar lagu…' : playlist ? `${songs.length} lagu` : '—'}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="hidden grid-cols-[48px_1fr_84px_112px] gap-3 border-b border-border px-4 py-3 text-xs text-muted sm:grid">
              <div>#</div>
              <div>Judul</div>
              <div className="text-right">Durasi</div>
              <div className="text-right">Aksi</div>
            </div>
            <div className="divide-y divide-border">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-4">
                  <div className="h-4 w-6 animate-pulse rounded bg-white/10" />
                  <div className="min-w-0 flex-1">
                    <div className="h-4 w-3/5 animate-pulse rounded bg-white/10" />
                    <div className="mt-2 h-3 w-2/5 animate-pulse rounded bg-white/10" />
                  </div>
                  <div className="hidden h-4 w-14 animate-pulse rounded bg-white/10 sm:block" />
                  <div className="hidden h-8 w-24 animate-pulse rounded-xl bg-white/10 sm:block" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? null : playlist && songs.length ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="hidden grid-cols-[48px_1fr_84px_112px] gap-3 border-b border-border px-4 py-3 text-xs text-muted sm:grid">
              <div>#</div>
              <div>Judul</div>
              <div className="text-right">Durasi</div>
              <div className="text-right">Aksi</div>
            </div>
            <div className="divide-y divide-border">
              {songs.map((song, idx) => (
                <div
                  key={song.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => playSong(song)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') playSong(song)
                  }}
                  className="group grid grid-cols-1 gap-2 px-4 py-4 outline-none transition hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:grid-cols-[48px_1fr_84px_112px] sm:items-center sm:gap-3"
                >
                  <div className="text-xs text-muted sm:text-sm">{idx + 1}</div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">{song.title}</div>
                    <div className="mt-1 truncate text-xs text-muted">{song.artist || 'Unknown artist'}</div>
                  </div>
                  <div className="text-xs text-muted sm:text-right">{song.duration || ''}</div>
                  <div className="flex items-center justify-start gap-2 sm:justify-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        playSong(song)
                      }}
                      className="af-press inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-2 text-xs text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
                    >
                      <Play className="af-icon h-4 w-4" />
                      <span className="hidden sm:inline">Putar</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        downloadMp4(song)
                      }}
                      className="af-press inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-2 text-xs text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
                    >
                      <Download className="af-icon h-4 w-4" />
                      <span className="hidden sm:inline">MP4</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : playlist ? (
          <div className="af-surface rounded-2xl border border-border bg-card p-6 text-center backdrop-blur">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-[color:rgba(2,6,23,0.35)]">
              <ListMusic className="h-6 w-6 text-foreground/80" />
            </div>
            <div className="mt-4 text-base font-semibold text-foreground">Belum ada lagu di playlist ini</div>
            <div className="mt-1 text-sm text-muted">Tambahkan lagu, lalu kembali ke sini untuk memutarnya.</div>
            <button
              type="button"
              onClick={() => router.push('/playlists')}
              className="af-press mt-4 inline-flex items-center justify-center rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-4 py-2 text-sm text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
            >
              Kembali
            </button>
          </div>
        ) : null}
      </section>
    </main>
  )
}
