'use client'

import { Ban, RefreshCw, Wrench } from 'lucide-react'

export function GateScreen(props: {
  mode: 'down' | 'blocked' | 'loading' | 'error'
  message?: string | null
  onRetry?: (() => void) | null
}) {
  const title =
    props.mode === 'down'
      ? 'Website Down'
      : props.mode === 'blocked'
        ? 'Akses Diblokir'
        : props.mode === 'error'
          ? 'Gagal memuat status'
          : 'Memuat…'

  const Icon =
    props.mode === 'down'
      ? Wrench
      : props.mode === 'blocked'
        ? Ban
        : props.mode === 'error'
          ? RefreshCw
          : Wrench

  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl items-center justify-center px-4 py-12">
      <div className="af-surface w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card p-6 backdrop-blur sm:p-8">
        <div className="flex items-start gap-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-[color:rgba(2,6,23,0.35)]">
            <Icon className={'h-6 w-6 ' + (props.mode === 'blocked' ? 'text-red-200' : 'text-primary')} />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-semibold text-foreground">{title}</div>
            <div className="mt-1 text-sm leading-relaxed text-muted">
              {props.message || (props.mode === 'blocked' ? 'Akses ke website ini sedang dibatasi.' : 'Sedang maintenance, coba lagi nanti.')}
            </div>
          </div>
        </div>

        {props.onRetry ? (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={props.onRetry}
              className="af-press inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-[color:#04110A] transition hover:brightness-110"
            >
              <RefreshCw className="af-icon h-4 w-4" />
              <span>Coba lagi</span>
            </button>
          </div>
        ) : null}
      </div>
    </main>
  )
}

