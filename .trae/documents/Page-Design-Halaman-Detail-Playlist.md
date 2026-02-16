# Page Design — Halaman Detail Playlist

## 1) Layout
- Pendekatan: desktop-first.
- Sistem layout: CSS Grid 12 kolom untuk area konten utama + Flexbox untuk alignment komponen kecil.
- Container: max-width 1120–1200px, center aligned, padding horizontal 24px (desktop), 16px (tablet/mobile).
- Spacing: skala 4/8/12/16/24/32px; gunakan 24–32px antar section utama.
- Responsif:
  - ≥1024px: header 2 kolom (cover kiri, info kanan), list bergaya “table-like”.
  - 768–1023px: header tetap 2 kolom namun gap diperkecil; metadata menjadi chips wrap.
  - ≤767px: header jadi stacked (cover di atas), list jadi kartu/baris stacked; target sentuh min 44px.

## 2) Meta Information
- Title: "{Nama Playlist} — Detail Playlist"
- Description: "Detail playlist {Nama Playlist}: ringkasan dan daftar lagu."
- Open Graph:
  - og:title: "{Nama Playlist}"
  - og:description: "Lihat detail playlist dan daftar lagu."
  - og:image: gunakan cover playlist bila tersedia

## 3) Global Styles (Design Tokens)
- Colors:
  - Background: #0B0F14 (atau netral gelap) / #FFFFFF (bila tema terang). Konsisten dengan tema aplikasi.
  - Surface/Card: naik 1 tingkat kontras dari background.
  - Text:
    - Primary: 90–95% kontras terhadap background
    - Secondary: 70–80% kontras
  - Accent/Primary action: 1 warna aksen utama (mis. indigo/emerald), gunakan untuk link dan tombol “Coba lagi”.
  - Border/Divider: 1px, low-contrast (mis. 10–15% opacity).
- Typography (desktop):
  - H1 (Judul playlist): 28–32px / 1.2
  - H2 (Section title): 18–20px / 1.3
  - Body: 14–16px / 1.6
  - Caption/meta: 12–13px / 1.4
- Buttons & states:
  - Primary button: solid accent; hover +8% brightness; disabled 40% opacity.
  - Secondary button: outline/ghost; hover: surface elevated.
  - Focus: ring 2px accent dengan offset 2px.
- Links:
  - Default: accent, underline on hover.

## 4) Page Structure
Pola halaman: stacked sections dalam satu container.
1. Top bar (global)
2. Area konteks (Back + breadcrumb/judul konteks)
3. Header ringkasan playlist
4. Section “Daftar Lagu”
5. State layers (loading/empty/error) menggantikan konten section terkait

## 5) Sections & Components

### 5.1 Top Bar (Global)
- Elemen: nama aplikasi/logo (kiri), area kosong/slot (kanan) untuk konsistensi.
- Perilaku: sticky opsional; tinggi 56–64px.

### 5.2 Navigasi Konteks
- Back button: ikon + label “Kembali”, posisi kiri atas konten.
- Breadcrumb (opsional): “Playlist / {Nama Playlist}” sebagai teks sekunder (jangan lebih dominan dari judul).
- Aksesibilitas: back dapat diakses keyboard; aria-label jelas.

### 5.3 Header Ringkasan Playlist
- Layout desktop (2 kolom):
  - Kiri: cover 160–200px, rasio 1:1, radius 12px.
  - Kanan: judul (H1), deskripsi singkat (maks 2–3 baris, clamp), meta row.
- Meta row (chips/inline): contoh konten bila tersedia: “{n} lagu”, “{durasi total}”. Jika tidak tersedia, jangan tampilkan placeholder.
- Divider halus di bawah header untuk memisahkan dari list.

### 5.4 Section: Daftar Lagu
- Judul section: “Daftar Lagu” + subteks kecil (mis. “{n} lagu” bila tersedia).
- Tampilan desktop (table-like list):
  - Kolom: #, Judul, (opsional) Artis, (opsional) Durasi.
  - Row height 48–56px; zebra sangat halus atau hanya hover background.
  - Hover: surface naik 1 tingkat; cursor pointer hanya jika row memang dapat diklik.
  - Focus: outline/ring pada row.
- Tampilan mobile (stacked rows):
  - Baris menjadi 2 baris teks: Judul (utama) + meta (sekunder) di bawah.
  - Durasi (jika ada) rata kanan atau di meta.

### 5.5 State: Loading
- Gunakan skeleton untuk:
  - Cover (kotak 1:1)
  - 2–3 garis judul/deskripsi
  - 8–12 baris list (rectangles)
- Aturan: skeleton mengikuti ukuran final untuk mencegah layout shift.
- Interaksi: nonaktifkan tombol retry/back? Back tetap aktif; interaksi list dinonaktifkan.

### 5.6 State: Empty
- Trigger: playlist berhasil dimuat tetapi daftar lagu kosong.
- Komponen:
  - Ilustrasi/ikon sederhana (opsional)
  - Judul: “Belum ada lagu di playlist ini”
  - Deskripsi: 1 kalimat singkat yang netral
  - Aksi: link/tombol sekunder “Kembali” (ke halaman sebelumnya)

### 5.7 State: Error
- Trigger: gagal memuat data playlist atau daftar lagu.
- Komponen:
  - Error banner/card di area konten (bukan toast yang cepat hilang)
  - Judul: “Gagal memuat playlist”
  - Deskripsi: “Periksa koneksi lalu coba lagi.” (hindari detail teknis)
  - Actions: tombol primary “Coba lagi” + tombol/link secondary “Kembali”
- Perilaku: retry kembali ke state loading.

### 5.8 Micro-interactions
- Transisi: 150–200ms ease-out untuk hover/elevasi.
- Preferensi aksesibilitas: hormati `prefers-reduced-motion` (matikan shimmer/animasi besar bila aktif).

### 5.9 Validasi keterbacaan (ceklist)
- Panjang baris teks deskripsi: 60–80 karakter (desktop).
- Kontras minimal WCAG AA untuk teks utama.
- Spasi antar elemen konsisten (gunakan token), tidak ada “crowding” di atas fold.
- Fokus keyboard terlihat di semua kontrol utama (Back, Retry, item list bila inter