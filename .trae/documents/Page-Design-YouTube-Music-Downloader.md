# Page Design Spec — YouTube Music Downloader (Desktop-first)

## Global Styles (Design Tokens)
- Theme: Dark (pure black) + neon green accent.
- Colors:
  - Background: #000000
  - Surface/Card: #1a1a1a
  - Border: #333333
  - Primary/Accent: #00ff00
  - Text primary: #ffffff; Text secondary: #888888
- Typography: Inter/system; scale: 12/14/16/20/24; heading weight 600–700.
- Buttons:
  - Primary: bg #00ff00, text #000; hover: glow + sedikit naik (translate-y-0.5)
  - Secondary: bg transparent, border #333; hover: border #00ff00
- Links: underline on hover; warna #00ff00.
- Cards: glassmorphism ringan (bg opacity + blur) + hover border neon.

## Responsive Rules (desktop-first)
- Breakpoints: Desktop ≥1024 (default), Tablet 768–1023, Mobile <768.
- Grid lagu: 4 kolom desktop, 2 tablet, 1 mobile.
- Player bawah: selalu fixed; pada mobile, kontrol disederhanakan (ikon).

---

## Page: Login
### Meta Information
- Title: "Login — YouTube Music Downloader"
- Description: "Masuk untuk streaming MP3 dan download MP4."

### Layout
- Centered auth container (max-w 420px) dengan Flexbox.

### Page Structure
1. Brand header (logo/nama aplikasi)
2. Auth card (form)
3. Footer kecil (tautan register)

### Sections & Components
- AuthCard
  - Input: Email, Password
  - Button: "Login"
  - Error area (inline)
  - Link: "Belum punya akun? Register"
- State:
  - Loading state di tombol
  - Validasi basic (required, format email)

---

## Page: Register
### Meta Information
- Title: "Register — YouTube Music Downloader"
- Description: "Buat akun; user pertama otomatis Super Admin."

### Layout & Structure
- Sama seperti Login, dengan penekanan copy untuk role otomatis.

### Sections & Components
- AuthCard
  - Input: Email, Password, Confirm Password
  - Button: "Register"
  - Helper text: "Akun pertama menjadi Super Admin"

---

## Page: Beranda Musik (User)
### Meta Information
- Title: "Music — YouTube Music Downloader"
- Description: "Browse dan streaming MP3; download MP4 dengan pilihan resolusi."
- Open Graph: judul + deskripsi singkat, image default (thumbnail app).

### Layout
- Header (sticky top) + konten grid + Player fixed bottom.
- Konten menggunakan CSS Grid; spacing 16–24px.

### Page Structure
1. Top Navbar
2. Search row
3. Song grid
4. Bottom Music Player (selalu ada)

### Sections & Components
- Navbar
  - Brand kiri
  - Tombol logout kanan
- SearchBar
  - Input search (debounced)
  - Counter hasil (opsional)
- SongGrid
  - SongCard (thumbnail, title, artist, duration)
  - Overlay tombol play (muncul saat hover)
  - CTA "Download MP4" + dropdown resolusi (360/480/720/1080)
- MusicPlayer (Bottom Bar)
  - Kiri: thumbnail + title/artist
  - Tengah: prev/play/pause/next + progress slider + time
  - Kanan: volume slider
- Interaction states
  - Klik SongCard: set current song & play
  - End of track: auto-play random
  - Toast: sukses/gagal download MP4

---

## Page: Dashboard Super Admin
### Meta Information
- Title: "Dashboard — Super Admin"
- Description: "Kelola upload, lagu, playlist, dan user."

### Layout
- Two-column dashboard: Sidebar kiri (collapsible) + content area kanan.
- Content area memakai stacked sections dan table/list.

### Page Structure
1. Sidebar
2. Header content (judul halaman + aksi utama)
3. Tab/section konten (Upload / Manage Songs / Playlists / Users)

### Sections & Components
- Sidebar
  - Menu: Dashboard, Upload, Manage Songs, Playlists, Users
  - Active state: border/indicator neon
  - Collapse toggle
- Upload Section
  - UploadForm: input YouTube URL + button "Convert & Upload"
  - Progress area: stepper (Fetch info → Convert → Upload → Save)
  - Result preview: thumbnail + title + duration
- Manage Songs Section
  - SongsTable: title, artist, duration, created_at
  - Row actions: Edit (modal), Delete (confirm)
- Playlists Section
  - CreatePlaylistForm: name + multi-select songs
  - PlaylistList: nama + jumlah lagu
- Users Section
  - CreateUserForm: email + password (atau invite sederhana)
  - UsersTable: email + role + created_at
