import { create } from 'zustand'
import type { Song } from '@/lib/types'

type PlayerState = {
  queue: Song[]
  current: Song | null
  isPlaying: boolean
  volume: number
  setQueue: (songs: Song[]) => void
  playSong: (song: Song) => void
  toggle: () => void
  next: () => void
  prev: () => void
  setVolume: (v: number) => void
  playRandom: () => void
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  current: null,
  isPlaying: false,
  volume: 0.9,
  setQueue: (songs) => set({ queue: songs }),
  playSong: (song) => set({ current: song, isPlaying: true }),
  toggle: () => set((s) => ({ isPlaying: !s.isPlaying })),
  next: () => {
    const { queue, current } = get()
    if (!queue.length) return
    if (!current) return set({ current: queue[0], isPlaying: true })
    const idx = queue.findIndex((q) => q.id === current.id)
    const nextSong = queue[(idx + 1) % queue.length]
    set({ current: nextSong, isPlaying: true })
  },
  prev: () => {
    const { queue, current } = get()
    if (!queue.length) return
    if (!current) return set({ current: queue[0], isPlaying: true })
    const idx = queue.findIndex((q) => q.id === current.id)
    const prevSong = queue[(idx - 1 + queue.length) % queue.length]
    set({ current: prevSong, isPlaying: true })
  },
  setVolume: (v) => set({ volume: Math.max(0, Math.min(1, v)) }),
  playRandom: () => {
    const { queue } = get()
    if (!queue.length) return
    const song = queue[Math.floor(Math.random() * queue.length)]
    set({ current: song, isPlaying: true })
  },
}))

