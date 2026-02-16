# Supabase Setup — YouTube Music Downloader

## Env

* Buat file `yt-music-downloader/.env.local` berdasarkan `yt-music-downloader/.env.example`.

* Pastikan 3 env ini terisi:

  * `NEXT_PUBLIC_SUPABASE_URL`

  * `NEXT_PUBLIC_SUPABASE_ANON_KEY`

  * `SUPABASE_SERVICE_ROLE_KEY`

## Database (Tables + Trigger Role)

* Jalankan migrasi SQL:

  * `yt-music-downloader/supabase/migrations/0001_init.sql`

* Efeknya:

  * Membuat tabel `profiles`, `songs`, `playlists`

  * Membuat trigger `on_auth_user_created` untuk insert ke `profiles`

  * User pertama otomatis `super_admin`, user berikutnya `user`

  * Mengaktifkan RLS + policy dasar + grant privileges

## Storage Bucket (MP3)

* Jalankan migrasi SQL:

  * `yt-music-downloader/supabase/migrations/0002_storage.sql`

* Efeknya:

  * Membuat bucket `songs` dan men-set `public=true`

## Catatan yt-dlp

* Endpoint convert MP3 dan download MP4 memerlukan `yt-dlp` + `ffmpeg` tersedia di PATH runtime.

* Endpoint terkait:

  * `POST /api/songs/upload`

  * `POST /api/download/mp4`

