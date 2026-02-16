'use client'

import Image from 'next/image'
import { Download, Play } from 'lucide-react'
import type { Song } from '@/lib/types'
import { usePlayerStore } from '@/lib/player/store'

export function SongCard(props: { song: Song }) {
  const playSong = usePlayerStore((s) => s.playSong)

  async function onDownloadMp4() {
    const resolution = window.prompt('Resolusi MP4? (360/480/720/1080)', '720')
    const r = Number(resolution)
    if (![360, 480, 720, 1080].includes(r)) return

    const res = await fetch('/api/download/mp4', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ youtubeUrl: props.song.youtube_url, resolution: r }),
    })

    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${props.song.title}.mp4`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="af-surface af-hoverlift af-press group relative overflow-hidden rounded-2xl border border-border bg-card p-3 backdrop-blur hover:border-primary/30 hover:bg-white/10">
      <div className="af-tilt relative aspect-square w-full overflow-hidden rounded-xl">
        <Image
          src={props.song.thumbnail_url || '/globe.svg'}
          alt={props.song.title}
          fill
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          sizes="(max-width: 768px) 100vw, 25vw"
        />
        <button
          type="button"
          onClick={() => playSong(props.song)}
          className="af-icon-pop absolute inset-0 flex items-center justify-center bg-[color:rgba(11,15,20,0.55)] opacity-0 transition group-hover:opacity-100"
        >
          <span className="af-badge-glow inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-[color:#04110A] shadow-lg shadow-primary/30 transition group-hover:scale-[1.06] motion-reduce:transform-none">
            <Play className="af-icon h-5 w-5" />
          </span>
        </button>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      <div className="mt-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-foreground">{props.song.title}</div>
            <div className="truncate text-xs text-muted">{props.song.artist || 'Unknown artist'}</div>
          </div>
          <div className="shrink-0 text-xs text-muted">{props.song.duration || ''}</div>
        </div>

        <button
          type="button"
          onClick={onDownloadMp4}
          className="af-press af-ripple af-icon-spin mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-2 text-xs text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
        >
          <Download className="af-icon h-4 w-4" />
          <span>Download MP4</span>
        </button>
      </div>
    </div>
  )
}
