import { Navbar } from '@/components/Navbar'
import { MusicPlayer } from '@/components/MusicPlayer'

export default function UserLayout(props: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <Navbar variant="user" />
      <div className="pb-28">{props.children}</div>
      <MusicPlayer />
    </div>
  )
}
