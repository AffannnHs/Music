## 1.Architecture design
```mermaid
graph TD
  A["User Browser"] --> B["React Frontend Application"]
  B --> C["Data Fetch Layer (Existing)"]
  C --> D["Sumber Data Playlist (Existing)"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Service Layer (Existing)"
    D
  end
```

## 2.Technology Description
- Frontend: React@18 + TypeScript + tailwindcss@3 + react-router
- Backend: None (cakupan perubahan hanya UI; integrasi data mengikuti sumber yang sudah ada)

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /playlists/:playlistId | Halaman Detail Playlist: menampilkan ringkasan playlist, daftar lagu, serta state loading/empty/error |