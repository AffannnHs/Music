'use client'

import Image from 'next/image'
import { Check, Loader2, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Song } from '@/lib/types'

type StepKey = 'fetch' | 'convert' | 'upload' | 'save'
type StepStatus = 'pending' | 'active' | 'done' | 'error'

const steps: Array<{ key: StepKey; label: string }> = [
  { key: 'fetch', label: 'Fetch info' },
  { key: 'convert', label: 'Convert' },
  { key: 'upload', label: 'Upload' },
  { key: 'save', label: 'Save' },
]

function getStatusCopy(activeKey: StepKey) {
  if (activeKey === 'fetch') return 'Mengambil info video…'
  if (activeKey === 'convert') return 'Mengonversi audio…'
  if (activeKey === 'upload') return 'Mengunggah ke storage…'
  return 'Menyimpan ke database…'
}

function validateYoutubeUrl(input: string) {
  const trimmed = input.trim()
  if (!trimmed) return 'URL wajib diisi.'
  if (trimmed.includes(' ')) return 'URL tidak valid (ada spasi).'
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return 'URL tidak valid.'
  }

  const host = url.hostname.toLowerCase()
  const isYoutube =
    host === 'youtu.be' ||
    host === 'youtube.com' ||
    host === 'www.youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com'

  if (!isYoutube) return 'Masukkan link YouTube / youtu.be.'

  if (host === 'youtu.be') {
    const id = url.pathname.replace('/', '').trim()
    if (!id) return 'Link youtu.be tidak ada video id.'
    return null
  }

  const v = url.searchParams.get('v')
  if (!v) return 'Link YouTube tidak ada parameter v.'
  return null
}

type SseStepPayload = { step: StepKey; status: StepStatus; message?: string }
type SseErrorPayload = { step: StepKey; message: string; status: number }
type NonStreamErrorPayload = { error?: string; step?: StepKey }

function applyStepUpdate(cur: Record<StepKey, StepStatus>, payload: SseStepPayload) {
  const next: Record<StepKey, StepStatus> = { ...cur }
  next[payload.step] = payload.status
  return next
}

function parseSseChunk(buffer: string) {
  const parts = buffer.split('\n\n')
  const complete = parts.slice(0, -1)
  const rest = parts[parts.length - 1] ?? ''
  const events = complete
    .map((block) => {
      const lines = block.split('\n').filter(Boolean)
      let event = 'message'
      const dataLines: string[] = []
      for (const line of lines) {
        if (line.startsWith('event:')) event = line.slice('event:'.length).trim()
        if (line.startsWith('data:')) dataLines.push(line.slice('data:'.length).trim())
      }
      const dataStr = dataLines.join('\n')
      return { event, dataStr }
    })
    .filter((e) => e.dataStr.length > 0)
  return { events, rest }
}

export function UploadForm() {
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [phase, setPhase] = useState<'idle' | 'running' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState<string>('')
  const [resultSong, setResultSong] = useState<Song | null>(null)
  const [showDetail, setShowDetail] = useState(false)
  const [stepStatus, setStepStatus] = useState<Record<StepKey, StepStatus>>({
    fetch: 'pending',
    convert: 'pending',
    upload: 'pending',
    save: 'pending',
  })

  const activeStep = useMemo(() => {
    for (const s of steps) {
      if (stepStatus[s.key] === 'active') return s.key
    }
    return 'fetch' as StepKey
  }, [stepStatus])

  function resetSteps() {
    setStepStatus({ fetch: 'pending', convert: 'pending', upload: 'pending', save: 'pending' })
  }

  function applyError(step: StepKey, text: string) {
    setPhase('error')
    setStepStatus((cur) => {
      const next: Record<StepKey, StepStatus> = { ...cur }
      next[step] = 'error'
      for (const k of Object.keys(next) as StepKey[]) {
        if (k !== step && next[k] === 'active') next[k] = 'pending'
      }
      return next
    })
    setMessage(text || 'Gagal upload')
    setShowDetail(false)
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const urlError = validateYoutubeUrl(youtubeUrl)
    if (urlError) {
      resetSteps()
      setStepStatus((cur) => ({ ...cur, fetch: 'error' }))
      setPhase('error')
      setMessage(urlError)
      setShowDetail(false)
      return
    }

    setPhase('running')
    setResultSong(null)
    setShowDetail(false)
    resetSteps()
    setStepStatus((cur) => ({ ...cur, fetch: 'active' }))
    setMessage(getStatusCopy('fetch'))

    const res = await fetch('/api/songs/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({ youtubeUrl }),
    })

    const contentType = res.headers.get('content-type') || ''
    const isStream = contentType.includes('text/event-stream')

    if (isStream && res.body) {
      const reader = res.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parsed = parseSseChunk(buffer)
        buffer = parsed.rest

        for (const evt of parsed.events) {
          if (evt.event === 'step') {
            const payload = JSON.parse(evt.dataStr) as SseStepPayload
            setStepStatus((cur) => applyStepUpdate(cur, payload))
            if (payload.message) setMessage(payload.message)
            else setMessage(getStatusCopy(payload.step))
          }

          if (evt.event === 'error') {
            const payload = JSON.parse(evt.dataStr) as SseErrorPayload
            applyError(payload.step, payload.message)
          }

          if (evt.event === 'done') {
            const payload = JSON.parse(evt.dataStr) as { song?: Song } | null
            setStepStatus({ fetch: 'done', convert: 'done', upload: 'done', save: 'done' })
            setPhase('done')
            setMessage('Sukses. Lagu ditambahkan.')
            setResultSong(payload?.song ?? null)
            setYoutubeUrl('')
          }
        }
      }

      return
    }

    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as NonStreamErrorPayload | null
      const fallback = await res.text().catch(() => '')
      const step = payload?.step ?? activeStep
      applyError(step, payload?.error || fallback || 'Gagal upload')
      return
    }

    const json = (await res.json().catch(() => null)) as { song?: Song } | null
    setStepStatus({ fetch: 'done', convert: 'done', upload: 'done', save: 'done' })
    setPhase('done')
    setMessage('Sukses. Lagu ditambahkan.')
    setResultSong(json?.song ?? null)
    setYoutubeUrl('')
  }

  return (
    <form
      onSubmit={onSubmit}
      className={
        'af-surface rounded-2xl border border-border bg-card p-4 backdrop-blur ' +
        (phase === 'error' ? 'af-shake ' : '') +
        (phase === 'running' ? 'ring-1 ring-primary/15 ' : '')
      }
    >
      <div className="text-sm font-semibold text-foreground">Upload YouTube → MP3</div>
      <div className="mt-1 text-xs text-muted">Masukkan link YouTube, sistem akan convert dan upload ke storage.</div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={youtubeUrl}
          onChange={(e) => setYoutubeUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="h-11 w-full flex-1 rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary/35"
        />
        <button
          type="submit"
          disabled={phase === 'running' || youtubeUrl.trim().length < 10}
          className="af-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-[color:#04110A] transition disabled:opacity-60 hover:brightness-110"
        >
          {phase === 'running' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
              <span>Processing…</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Convert & Upload</span>
            </>
          )}
        </button>
      </div>

      {phase !== 'idle' ? (
        <div className="mt-4 rounded-xl border border-border bg-card-solid p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className={"text-xs font-semibold " + (phase === 'error' ? 'text-red-200' : 'text-foreground')}>
                {phase === 'done' ? 'Selesai' : phase === 'error' ? 'Gagal' : 'Sedang diproses'}
              </div>
              <div aria-live="polite" className={"mt-1 text-xs " + (phase === 'error' ? 'text-red-200' : 'text-muted')}>
                {phase === 'error' && message.length > 180 ? (
                  <>
                    <div>{showDetail ? message : message.slice(0, 220) + '…'}</div>
                    <button
                      type="button"
                      onClick={() => setShowDetail((v) => !v)}
                      className="mt-2 text-xs text-primary underline"
                    >
                      {showDetail ? 'Sembunyikan detail' : 'Lihat detail'}
                    </button>
                  </>
                ) : (
                  message
                )}
              </div>
            </div>
            {phase === 'done' ? (
              <div className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-1 text-xs text-primary">
                <Check className="h-4 w-4" />
                <span>OK</span>
              </div>
            ) : null}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {steps.map((s) => {
              const st = stepStatus[s.key]
              const isActive = st === 'active'
              const isDone = st === 'done'
              const isError = st === 'error'

              return (
                <div key={s.key} className="flex items-center gap-2">
                  <div
                    className={
                      'flex h-6 w-6 items-center justify-center rounded-full border text-xs ' +
                      (isDone
                        ? 'border-primary/30 bg-primary/15 text-primary'
                        : isError
                          ? 'border-red-300/50 bg-red-500/10 text-red-200'
                          : isActive
                            ? 'border-primary/35 bg-primary/10 text-primary'
                            : 'border-border bg-[color:rgba(2,6,23,0.35)] text-muted')
                    }
                  >
                    {isDone ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <span className={isActive ? 'h-2 w-2 rounded-full bg-primary animate-pulse motion-reduce:animate-none' : ''} />
                    )}
                  </div>
                  <div className={"text-xs " + (isError ? 'text-red-200' : isActive ? 'text-foreground' : 'text-muted')}>
                    {s.label}
                  </div>
                </div>
              )
            })}
          </div>

          {phase === 'running' ? (
            <div className="mt-3">
              <div className="h-1 w-full rounded-full bg-border af-indeterminate" />
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
                <div>Progress</div>
                <div>Live</div>
              </div>
            </div>
          ) : null}

          {resultSong ? (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] p-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-border bg-card-solid">
                <Image
                  src={resultSong.thumbnail_url || '/globe.svg'}
                  alt={resultSong.title}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">{resultSong.title}</div>
                <div className="truncate text-xs text-muted">
                  {resultSong.artist || 'Unknown artist'}
                  {resultSong.duration ? ` • ${resultSong.duration}` : ''}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </form>
  )
}
