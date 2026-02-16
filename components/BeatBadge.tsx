'use client'

import type { CSSProperties } from 'react'
import { useMemo } from 'react'

export function BeatBadge(props: { className?: string; active?: boolean }) {
  const bars = useMemo(() => [92, 86, 78, 72, 66, 60, 55, 50, 45, 40, 35, 30, 26, 22], [])
  const isActive = props.active !== false

  return (
    <div
      className={
        'af-eq-badge overflow-hidden rounded-2xl border border-border bg-[color:rgba(2,6,23,0.35)] ' +
        (props.className ?? '')
      }
      aria-hidden="true"
    >
      <div className={'af-eq' + (isActive ? '' : ' af-eq--idle')}>
        {bars.map((h, i) => (
          <span
            key={i}
            className="af-eq-bar"
            style={
              {
                ['--eq-h' as never]: `${h}%`,
                ['--eq-d' as never]: `${i * 0.06}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
    </div>
  )
}
