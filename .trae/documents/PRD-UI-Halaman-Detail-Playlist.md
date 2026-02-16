## 1. Product Overview
Menyempurnakan UI halaman Detail Playlist agar terlihat modern, rapi, dan responsif.
Fokus utama: keterbacaan, hierarchy informasi, serta state loading/empty/error yang jelas.

## 2. Core Features

### 2.1 Feature Module
Kebutuhan UI ini terdiri dari halaman berikut:
1. **Halaman Detail Playlist**: ringkasan playlist, daftar lagu, serta state loading/empty/error yang konsisten dan aksesibel.

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|------------------|
| Halaman Detail Playlist | Struktur & hierarchy | Menata informasi dengan urutan jelas: navigasi → ringkasan playlist → daftar lagu; menjaga jarak/whitespace dan alignment konsisten. |
| Halaman Detail Playlist | Ringkasan playlist (header) | Menampilkan cover (jika ada), judul playlist, deskripsi singkat (opsional), dan metadata ringkas (mis. jumlah lagu bila tersedia) dengan tipografi yang mudah dibaca. |
| Halaman Detail Playlist | Navigasi konteks | Menyediakan tombol kembali dan breadcrumb/judul konteks yang tidak mengganggu konten utama. |
| Halaman Detail Playlist | Daftar lagu | Menampilkan daftar lagu dengan baris yang mudah discan (nomor urut, judul, artis/durasi bila tersedia), pemisah yang halus, dan hover/focus state yang jelas. |
| Halaman Detail Playlist | State: Loading | Menampilkan skeleton/placeholder untuk header dan daftar lagu; mencegah layout shift; menonaktifkan interaksi yang memicu error selama loading. |
| Halaman Detail Playlist | State: Empty | Menampilkan empty state bila playlist tidak memiliki lagu: pesan singkat yang informatif + tautan aksi aman (mis. kembali ke halaman sebelumnya). |
| Halaman Detail Playlist | State: Error | Menampilkan error state dengan judul masalah, ringkasan penyebab umum (mis. gagal memuat data), serta tombol “Coba lagi” (retry) dan opsi kembali. |
| Halaman Detail Playlist | Responsif & aksesibilitas | Mengadaptasi layout dari desktop ke mobile (stacking, ukuran teks, tabel→list); memastikan kontras, fokus keyboard, dan target sentuh memadai. |

## 3. Core Process
Alur utama pengguna:
1. Kamu membuka halaman Detail Playlist dari halaman sebelumnya (mis. daftar playlist).
2. Halaman menampilkan state loading (skeleton) sambil mengambil data playlist.
3. Jika data berhasil dan playlist berisi lagu, halaman menampilkan ringkasan playlist + daftar lagu.
4. Jika data berhasil namun tidak ada lagu, halaman menampilkan empty state yang jelas.
5. Jika terjadi kegagalan memuat data, halaman menampilkan error state dan kamu dapat menekan “Coba lagi” atau kembali.

```mermaid
graph TD
  A["Halaman Sebelumnya (mis. Daftar Playlist)"] --> B["Halaman Detail Playlist"]
  B --> C["State: Loading"]
  C --> D["State: Sukses (Ada Lagu)"]
  C --> E["State: Empty (Tidak Ada Lagu)"]
  C --> F["State: Error"]
  F --> C
  D --> A
  E --> A
```