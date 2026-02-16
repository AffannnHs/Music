## 1.Architecture design
```mermaid
graph TD
  U["User Browser"] --> N["Next.js 14 App (React UI)"]
  N --> A["Next.js API Routes (/app/api)"]
  A --> Y["yt-dlp (child_process)"]
  A --> S["Supabase SDK (Server-side)"]
  S --> SB["Supabase (Auth + Postgres + Storage)"]

  subgraph "Frontend Layer"
    N
  end

  subgraph "Backend Layer (in the same Next.js project)"
    A
    Y
    S
  end

  subgraph "Service Layer (Provided by Supabase)"
    SB
  end
end
```

## 2.Technology Description
- Frontend: Next.js@14 + React@18 + TypeScript + TailwindCSS
- Backend: Next.js Route Handlers (App Router) + yt-dlp (invoked via Node.js child_process)
- Database/Auth/Storage: Supabase (PostgreSQL + Auth + Storage)

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /login | Login user dengan email+password |
| /register | Registrasi user (first user => super_admin) |
| / | Beranda musik user: browse + search + play + download MP4 |
| /dashboard | Landing dashboard super admin |
| /dashboard/upload | Upload URL YouTube → convert MP3 |
| /dashboard/songs | Edit/hapus lagu |
| /dashboard/playlists | Buat & lihat playlist |
| /dashboard/users | Buat & lihat user |

## 4.API definitions
### 4.1 Core Types (shared)
```ts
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
```

### 4.2 Endpoints
Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/user

Songs
- GET /api/songs (list semua lagu)
- POST /api/songs/upload (super_admin: YouTube URL → MP3)
- PUT /api/songs/[id] (super_admin: edit metadata)
- DELETE /api/songs/[id] (super_admin: hapus DB + file storage)
- GET /api/songs/search?q= (opsional; atau client-side filter)

Playlists (super_admin)
- GET /api/playlists
- POST /api/playlists
- PUT /api/playlists/[id]
- DELETE /api/playlists/[id]

Download
- POST /api/download/mp4 (user & super_admin: stream MP4 sementara)

## 5.Server architecture diagram
```mermaid
graph TD
  C["Client (React UI)"] --> R["Route Handlers (API)"]
  R --> SV["Service: Auth + Songs + Playlists"]
  SV --> REPO["Repository: Supabase SDK"]
  REPO --> DB["Supabase Postgres"]
  REPO --> ST["Supabase Storage (songs bucket)"]
  SV --> DL["Downloader: yt-dlp"]

  subgraph "Next.js Server"
    R
    SV
    REPO
    DL
  end
end
```

## 6.Data model(if applicable)
### 6.1 Data model definition
```mermaid
graph TD
  P["profiles"] -->|"created_by"| PL["playlists"]
  PL -->|"song_ids[]"| SO["songs"]
end
```
- profiles: id, email, role, created_at
- songs: id, title, artist, youtube_url, mp3_url, thumbnail_url, duration, created_at
- playlists: id, name, song_ids(UUID[]), created_by, created_at

### 6.2 Data Definition Language
profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('super_admin','user')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

songs
```sql
CREATE TABLE songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT,
  youtube_url TEXT NOT NULL,
  mp3_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

playlists
```sql
CREATE TABLE playlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  song_ids UUID[] NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

Storage
- Bucket: songs (MP3) untuk streaming.

Permissions (baseline; sesuaikan dengan RLS/policy yang kamu pakai)
```sql
GRANT SELECT ON songs TO anon;
GRANT ALL PRIVILEGES ON songs TO authenticated;
GRANT ALL PRIVILEGES ON profiles TO authenticated;
GRANT ALL PRIVILEGES ON playlists TO authenticated;
```
