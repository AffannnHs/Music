'use client'

import Image from 'next/image'
import { Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePlayerStore } from '@/lib/player/store'

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const lastRenderRef = useRef<number>(0)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const mediaSrcRef = useRef<MediaElementAudioSourceNode | null>(null)
  const current = usePlayerStore((s) => s.current)
  const isPlaying = usePlayerStore((s) => s.isPlaying)
  const toggle = usePlayerStore((s) => s.toggle)
  const next = usePlayerStore((s) => s.next)
  const prev = usePlayerStore((s) => s.prev)
  const volume = usePlayerStore((s) => s.volume)
  const setVolume = usePlayerStore((s) => s.setVolume)
  const playRandom = usePlayerStore((s) => s.playRandom)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [motionAllowed, setMotionAllowed] = useState(true)

  const src = useMemo(() => current?.mp3_url || '', [current])

  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.volume = clamp(volume, 0, 1)
  }, [volume])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setMotionAllowed(!mq.matches)
    const onChange = () => setMotionAllowed(!mq.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  function teardownAudioGraph() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    lastRenderRef.current = 0
  }

  const ensureAudioGraph = useCallback(() => {
    if (!motionAllowed) return
    const audioEl = audioRef.current
    if (!audioEl) return
    const canvas = canvasRef.current
    if (!canvas) return

    if (!audioCtxRef.current) {
      const w = window as unknown as {
        AudioContext?: typeof AudioContext
        webkitAudioContext?: typeof AudioContext
      }
      const AC = w.AudioContext || w.webkitAudioContext
      if (!AC) return
      audioCtxRef.current = new AC()
    }
    const ctx = audioCtxRef.current
    if (!ctx) return
    if (ctx.state === 'suspended') {
      void ctx.resume()
    }
    if (!mediaSrcRef.current) {
      mediaSrcRef.current = ctx.createMediaElementSource(audioEl)
    }
    if (!analyserRef.current) {
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 128
      analyser.smoothingTimeConstant = 0.85
      analyserRef.current = analyser
      mediaSrcRef.current.connect(analyser)
      analyser.connect(ctx.destination)
    }

    const barCount = 18
    const bufferLength = analyserRef.current.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const render = () => {
      const now = performance.now()
      if (now - lastRenderRef.current < 33) {
        rafRef.current = requestAnimationFrame(render)
        return
      }
      lastRenderRef.current = now

      const analyser = analyserRef.current
      const canvas = canvasRef.current
      if (!analyser || !canvas) {
        teardownAudioGraph()
        return
      }
      const c = canvas.getContext('2d')
      if (!c) {
        teardownAudioGraph()
        return
      }
      const w = canvas.width
      const h = canvas.height
      c.clearRect(0, 0, w, h)
      analyser.getByteFrequencyData(dataArray)

      const step = Math.floor(bufferLength / barCount)
      const barW = w / barCount
      const grad = c.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, 'rgba(52, 211, 153, 0.95)')
      grad.addColorStop(1, 'rgba(34, 211, 238, 0.75)')
      c.fillStyle = grad
      for (let i = 0; i < barCount; i++) {
        const v = dataArray[i * step] / 255
        const bh = Math.max(2, v * h)
        const x = i * barW + barW * 0.15
        const y = h - bh
        if (typeof c.roundRect === 'function') {
          c.roundRect(x, y, barW * 0.7, bh, 3)
          c.fill()
        } else {
          c.fillRect(x, y, barW * 0.7, bh)
        }
      }

      rafRef.current = requestAnimationFrame(render)
    }

    // set canvas size logical pixels
    const resize = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const rectW = canvas.clientWidth
      const rectH = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(rectW * dpr))
      canvas.height = Math.max(1, Math.floor(rectH * dpr))
    }
    if (rafRef.current) return
    resize()
    rafRef.current = requestAnimationFrame(render)
  }, [motionAllowed])

  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    if (!src) {
      el.pause()
      teardownAudioGraph()
      return
    }
    if (isPlaying) {
      void el.play()
      ensureAudioGraph()
    } else {
      el.pause()
      teardownAudioGraph()
    }
    return () => {
      teardownAudioGraph()
    }
  }, [isPlaying, src, motionAllowed, ensureAudioGraph])

  useEffect(() => {
    if (!motionAllowed) teardownAudioGraph()
  }, [motionAllowed])

  if (!current) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-[color:rgba(17,24,39,0.72)] backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-12 items-center gap-3 px-4 py-3">
        <div className="col-span-12 flex items-center gap-3 sm:col-span-4">
          <div className={(isPlaying ? 'af-badge-float ' : '') + 'relative h-12 w-12 overflow-hidden rounded-xl border border-border bg-card-solid'}>
            <Image src={current.thumbnail_url || '/globe.svg'} alt={current.title} fill className="object-cover" />
          </div>
          <div className="relative hidden h-12 w-28 overflow-hidden rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] sm:block">
            <canvas ref={canvasRef} className="h-full w-full" />
            {!motionAllowed ? (
              <div className="absolute inset-0 flex items-center justify-center text-[10px] text-muted">motion off</div>
            ) : null}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-foreground">{current.title}</div>
            <div className="truncate text-xs text-muted">{current.artist || 'Unknown artist'}</div>
          </div>
        </div>

        <div className="col-span-12 sm:col-span-6">
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous"
              className="af-press af-icon-spin rounded-full border border-border bg-card p-2 text-foreground transition hover:border-primary/30 hover:bg-white/10"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className={
                'af-press rounded-full bg-primary p-2 text-[color:#04110A] shadow shadow-primary/20 transition hover:brightness-110 ' +
                (isPlaying ? '' : 'af-icon-pop')
              }
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next"
              className="af-press af-icon-spin rounded-full border border-border bg-card p-2 text-foreground transition hover:border-primary/30 hover:bg-white/10"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <div className="w-12 text-right text-xs text-muted">{formatTime(time)}</div>
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={Math.min(time, duration || 0)}
              aria-label="Seek"
              onChange={(e) => {
                const v = Number(e.target.value)
                if (!audioRef.current) return
                audioRef.current.currentTime = v
                setTime(v)
              }}
              className="h-1 w-full accent-primary"
            />
            <div className="w-12 text-xs text-muted">{formatTime(duration)}</div>
          </div>
        </div>

        <div className="col-span-12 flex items-center justify-center gap-2 sm:col-span-2 sm:justify-end">
          <Volume2 className="h-4 w-4 text-muted" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            aria-label="Volume"
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-1 w-40 max-w-full accent-primary"
          />
        </div>

        <audio
          ref={audioRef}
          src={src}
          crossOrigin="anonymous"
          onTimeUpdate={(e) => setTime((e.target as HTMLAudioElement).currentTime)}
          onLoadedMetadata={(e) => setDuration((e.target as HTMLAudioElement).duration || 0)}
          onEnded={() => playRandom()}
        />
      </div>
    </div>
  )
}
