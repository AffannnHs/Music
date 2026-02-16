import { Navbar } from '@/components/Navbar'
import { Sidebar } from '@/components/Sidebar'

export default function DashboardLayout(props: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Navbar variant="admin" />
          <main className="mx-auto max-w-6xl px-4 py-6">{props.children}</main>
        </div>
      </div>
    </div>
  )
}
