## 1. Product Overview
Aplikasi web full-stack (unified) untuk mengelola koleksi musik dari YouTube: Super Admin dapat mengonversi link YouTube menjadi MP3 untuk streaming, sementara User dapat streaming MP3 dan mengunduh MP4.
Target: pengalaman “YouTube Music Library” privat dengan UI dark neon dan player selalu terlihat.

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Super Admin | Otomatis untuk user pertama yang registrasi | Upload link YouTube → convert MP3, edit/hapus lagu, kelola playlist, buat user, download MP4, streaming MP3 |
| User | Registrasi email+password setelah Super Admin ada | Streaming MP3, cari lagu, auto-play random berikutnya, download MP4 (pilih resolusi) |

### 2.2 Feature Module
Aplikasi terdiri dari halaman utama berikut:
1. **Login**: form login, tautan ke registrasi.
2. **Register**: form registrasi, penentuan role (first user = Super Admin).
3. **Beranda Musik (User)**: grid kartu lagu, pencarian judul, pemutar musik bawah (sticky), tombol download MP4 per lagu.
4. **Dashboard Super Admin**: sidebar navigasi, halaman/tabs untuk upload, kelola lagu, playlist, dan user.

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Login | Form login | Masuk dengan email+password; arahkan ke Beranda/Dashboard sesuai role.
| Login | Proteksi sesi | Menjaga sesi; redirect jika sudah login.
| Register | Form registrasi | Daftar email+password; tetapkan role: user pertama = super_admin, sisanya = user.
| Register | Validasi | Menolak email duplikat; tampilkan error untuk kredensial invalid.
| Beranda Musik (User) | Daftar lagu | Menampilkan lagu dari database (judul, artist/uploader, durasi, thumbnail).
| Beranda Musik (User) | Pencarian | Memfilter lagu berdasarkan judul (real-time, debounced).
| Beranda Musik (User) | Player bawah (sticky) | Memutar MP3 (play/pause, next/prev, seek, volume); tetap tampil saat navigasi.
| Beranda Musik (User) | Auto-play | Memutar lagu random saat lagu saat ini selesai.
| Beranda Musik (User) | Download MP4 | Memilih resolusi (360/480/720/1080) lalu unduh MP4 dari link YouTube.
| Dashboard Super Admin | Sidebar & navigasi | Menampilkan menu: Dashboard, Upload, Manage Songs, Playlists, Users.
| Dashboard Super Admin | Upload YouTube → MP3 | Menerima URL YouTube; menjalankan konversi MP3; upload ke storage; simpan metadata ke DB; tampilkan progress/loading dan error.
| Dashboard Super Admin | Kelola lagu | Edit metadata (title/artist) dan hapus lagu (hapus file storage + record DB).
| Dashboard Super Admin | Playlists | Membuat playlist (nama + daftar song_ids) dan melihat daftar playlist.
| Dashboard Super Admin | Users | Membuat akun user baru dan melihat daftar user (email + role).

## 3. Core Process
**Alur Auth & Role**
- Kamu registrasi akun: sistem mengecek apakah tabel profil masih kosong.
- Jika kosong, akun pertamamu menjadi **Super Admin**; jika tidak, menjadi **User**.
- Setelah login, kamu diarahkan sesuai role (Super Admin ke Dashboard, User ke Beranda Musik).

**Alur Super Admin (Upload MP3 dari YouTube)**
- Kamu memasukkan URL YouTube → sistem ambil metadata (judul, thumbnail, durasi/uploader).
- Sistem mengunduh & mengonversi ke MP3 → upload MP3 ke storage → simpan record lagu ke database.
- Lagu langsung muncul di Beranda Musik untuk streaming.

**Alur User (Streaming MP3 + Download MP4)**
- Kamu membuka Beranda Musik → cari lagu berdasarkan judul → klik kartu lagu untuk memutar.
- Player bawah tetap terlihat; saat lagu selesai, sistem auto-play lagu random.
- Untuk video, kamu pilih resolusi lalu unduh MP4 (file bersifat sementara, tidak disimpan).

```mermaid
graph TD
  A["Login"] --> B["Beranda Musik (User)"]
  A --> C["Dashboard Super Admin"]
  D["Register"] --> A
  C --> C1["Upload (YouTube -> MP3)"]
  C --> C2["Manage Songs"]
  C --> C3["Playlists"]
  C --> C4["Users"]
  B --> B1["Play MP3 (Player Bawah)"]
  B --> B2["Download MP4 (Pilih Resolusi)"]
```