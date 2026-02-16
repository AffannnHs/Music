# Page Design Spec — UI Modernisasi + Animasi Generate (Desktop-first)

## Global Styles (Design Tokens)
- Style direction: dark modern (charcoal) + accent emerald/teal, bukan neon tajam.
- Colors:
  - Background: #0B0F14
  - Surface/Card: #111827 (solid) atau rgba(17,24,39,0.72) untuk glass
  - Border: rgba(255,255,255,0.08)
  - Primary/Accent: #34D399 (emerald)
  - Secondary accent (optional gradient): #22D3EE (cyan)
  - Text primary: rgba(255,255,255,0.92); Text secondary: rgba(255,255,255,0.62)
- Radius: 12px (card), 10px (input), 999px (pill)
- Shadow: soft elevation (lebih “clean”, bukan glow berat). Hover: sedikit naik + shadow bertambah.
- Typography: Inter/system; scale 12/14/16/20/24/32; heading weight 600–700.
- Buttons:
  - Primary: bg emerald; text #04110A; hover: brightness + translateY(-1px)
  - Secondary: bg transparent; border halus; hover: border accent + surface slightly brighter
- Links: underline on hover; warna accent.

## Motion & Animation Guidelines (wajib, tanpa ubah flow)
- Prinsip: animasi dipakai untuk feedback status (loading/progress/success/error), bukan menambah langkah baru.
- Durasi:
  - Micro (hover/press): 120–180ms
  - Transisi panel/modal: 180–240ms
  - Loading shimmer/indeterminate bar: loop 1.2–1.6s
- Easing: ease-out untuk masuk, ease-in untuk keluar (atau spring ringan bila pakai framer-motion).
- Aksesibilitas: hormati `prefers-reduced-motion` (disable animasi non-esensial; tetap tampilkan status teks).

## Responsive Rules (desktop-first)
- Breakpoints: Desktop ≥1024 (default), Tablet 768–1023, Mobile <768.
- Grid lagu: 4 kolom desktop, 2 tablet, 1 mobile.
- Player bawah: selalu fixed; pada mobile kontrol disederhanakan (ikon + slider minimal).

---

## Page: Login
### Meta Information
- Title: "Login — YouTube Music Downloader"
- Description: "Masuk untuk streaming MP3 dan download MP4."

### Layout
- Centered auth container (max-w 420px) dengan Flexbox; background gradient halus (radial) di belakang card.

### Page Structure
1. Brand header
2. Auth card
3. Footer kecil (tautan register)

### Sections & Components
- AuthCard (surface glass + border halus)
  - Input: Email, Password (focus ring accent)
  - Button: "Login" (loading: spinner kecil + teks tetap)
  - Error area (inline) dengan animasi “fade in” ringan

---

## Page: Register
### Meta Information
- Title: "Register — YouTube Music Downloader"
- Description: "Buat akun; user pertama otomatis Super Admin."

### Layout & Structure
- Sama seperti Login.

### Sections & Components
- AuthCard
  - Input: Email, Password, Confirm Password
  - Button: "Register" (loading)
  - Helper text: "Akun pertama menjadi Super Admin" (badge pill kecil)

---

## Page: Beranda Musik (User)
### Meta Information
- Title: "Music — YouTube Music Downloader"
- Description: "Browse dan streaming MP3; download MP4 dengan pilihan resolusi."
- Open Graph: judul + deskripsi singkat, image default.

### Layout
- Header sticky top + konten grid + Player fixed bottom.
- Konten menggunakan CSS Grid; spacing 16–24px; max content width (mis. 1200–1280px) agar rapi.

### Page Structure
1. Top Navbar
2. Search row
3. Song grid
4. Bottom Music Player

### Sections & Components
- Navbar
  - Brand kiri
  - Tombol logout kanan
- SearchBar
  - Input search (debounced)
  - State: focus ring + icon search
- SongGrid
  - Skeleton cards saat loading
  - SongCard
    - Thumbnail (rounded)
    - Title + artist + duration
    - Hover: elevation + overlay tombol play (fade/scale-in)
    - CTA "Download MP4" + dropdown resolusi
- MusicPlayer (Bottom Bar)
  - Kiri: thumbnail + title/artist
  - Tengah: prev/play/pause/next + progress slider + time
  - Kanan: volume slider

---

## Page: Dashboard Super Admin
### Meta Information
- Title: "Dashboard — Super Admin"
- Description: "Kelola upload, lagu, playlist, dan user."

### Layout
- Two-column dashboard: Sidebar kiri (collapsible) + content area kanan.
- Content area: header + section container (cards) untuk tiap tab.

### Page Structure
1. Sidebar
2. Header content (judul halaman + aksi utama)
3. Konten tab (Upload / Manage Songs / Playlists / Users)

### Sections & Components
- Sidebar
  - Menu: Dashboard, Upload, Manage Songs, Playlists, Users
  - Active state: accent bar + background surface sedikit lebih terang
  - Collapse toggle

### Upload Section (Fokus Animasi Generate YouTube → MP3)
- UploadForm
  - Input URL YouTube (valid/invalid state)
  - Button "Convert & Upload"
- Progress Panel (wajib tampil setelah submit)
  - Stepper 4 langkah: Fetch info → Convert → Upload → Save
  - Animasi per langkah:
    - Active step: dot “pulse” + label lebih terang
    - Completed: checkmark “draw”/scale-in
    - Error: label merah + shake ringan pada step terkait
  - Progress bar:
    - Indeterminate bar bergerak jika tidak ada progress numerik
    - Teks status singkat (mis. "Mengonversi audio…")
  - Prevention:
    - Disable tombol submit selama proses berjalan
    - Sediakan tombol "Cancel" hanya jika memang sudah ada di flow saat ini (jika tidak ada, jangan tampilkan)
- Result Preview (setelah sukses)
  - Thumbnail + title + duration dalam card
  - Toast sukses (fade in/out)

### Manage Songs Section
- Table/List card
  - Row hover highlight
  - Edit modal: animasi slide/fade
  - Delete confirm: dialog compact

### Playlists Section
- CreatePlaylistForm: name + multi-select songs
- PlaylistList: kartu list (nama + jumlah lagu)

### Users Section
- CreateUserForm
- UsersTable
  - Badge role (pill)
  - Empty state (ilustrasi sederhana/placeholder)