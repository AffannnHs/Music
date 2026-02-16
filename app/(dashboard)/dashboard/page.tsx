import Link from 'next/link'

export default function DashboardHome() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card p-4 backdrop-blur">
        <div className="text-sm font-semibold text-foreground">Quick Actions</div>
        <div className="mt-3 grid gap-2">
          <Link
            href="/dashboard/upload"
            className="rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-2 text-sm text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
          >
            Upload YouTube → MP3
          </Link>
          <Link
            href="/dashboard/songs"
            className="rounded-xl border border-border bg-[color:rgba(2,6,23,0.35)] px-3 py-2 text-sm text-foreground transition hover:border-primary/30 hover:bg-[color:rgba(2,6,23,0.5)]"
          >
            Manage Songs
          </Link>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 backdrop-blur">
        <div className="text-sm font-semibold text-foreground">Notes</div>
        <div className="mt-2 text-sm text-muted">
          Upload MP3 membutuhkan <span className="text-foreground">yt-dlp</span> dan <span className="text-foreground">ffmpeg</span> terinstall di server.
        </div>
      </div>
    </div>
  )
}
