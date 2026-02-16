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
- UI Motion (untuk modernisasi + animasi progress): framer-motion (opsional) atau CSS animations berbasis Tailwind
- Backend: Next.js Route Handlers (App Router) + yt-dlp (invoked via Node.js child_process)
- Database/Auth/Storage: Supabase (PostgreSQL + Auth + Storage)

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /login | Login user dengan email+password |
| /register | Registrasi user (first user => super_admin) |
| / | Beranda musik user: browse + search + play + download MP4 |
| /dashboard | Landing dashboard super admin |
| /dashboard/upload | Upload URL YouTube → convert MP3 (dengan animasi progress) |
| /dashboard/songs | Edit/hapus lagu |
| /dashboard/playlists | Buat & lihat playlist |
| /dashboard/users | Buat & lihat user |

## 4.API definitions (UI impact only)
Update UI tidak mengubah kontrak endpoint. Frontend hanya menambah state UI untuk menampilkan:
- status langkah (fetch/convert/upload/save)
- progress indeterminate (jika tidak ada progress numerik)
- state sukses/gagal + toast

Tipe data inti tetap sama seperti implementasi saat ini (Role, Profile, Song, Playlist).

## 6.Data model(if applicable)
Model data tidak berubah untuk kebutuhan UI modernisasi dan animasi.