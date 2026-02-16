export type Role = 'super_admin' | 'user'

export type Profile = {
  id: string
  email: string
  role: Role
  created_at: string
}

export type Song = {
  id: string
  title: string
  artist: string | null
  youtube_url: string
  mp3_url: string
  thumbnail_url: string | null
  duration: string | null
  created_at: string
}

export type Playlist = {
  id: string
  name: string
  song_ids: string[]
  created_by: string
  created_at: string
}

