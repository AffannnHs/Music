'use client'

import Link from 'next/link'
import { LayoutDashboard, Upload, Music2, ListMusic, Users } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { APP_NAME } from '@/lib/config'

const items = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/upload', label: 'Upload', icon: Upload },
  { href: '/dashboard/songs', label: 'Manage Songs', icon: Music2 },
  { href: '/dashboard/playlists', label: 'Playlists', icon: ListMusic },
  { href: '/dashboard/users', label: 'Users', icon: Users },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 flex-none border-r border-border bg-[color:rgba(11,15,20,0.72)] p-4 backdrop-blur lg:block">
      <div className="mb-4 flex items-center gap-2">
        <div className="relative h-8 w-8 overflow-hidden rounded-lg bg-primary/15 ring-1 ring-primary/35">
          <div className="absolute inset-0 af-badge-glow bg-gradient-to-br from-primary/20 via-transparent to-[color:rgba(34,211,238,0.18)]" />
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">{APP_NAME}</div>
          <div className="text-xs text-muted">Admin Console</div>
        </div>
      </div>

      <nav className="space-y-1">
        {items.map((it) => {
          const active = pathname === it.href
          const Icon = it.icon
          return (
            <Link
              key={it.href}
              href={it.href}
              className={
                'af-press flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ' +
                (active
                  ? 'border border-primary/25 bg-primary/10 text-foreground'
                  : 'border border-transparent text-muted hover:border-border hover:bg-card')
              }
            >
              <Icon className={(active ? 'h-4 w-4 text-primary' : 'h-4 w-4 text-muted') + ' af-icon'} />
              <span>{it.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
