# Affan Music

Full-stack web app untuk streaming MP3 dan download MP4 dengan role Super Admin vs User.

## Getting Started

Kalau kamu baru pindahin folder project (mis. dari folder lain ke `Music`) dan ada error aneh, bersihkan cache build dulu:

```bash
npm run clean
```

## Supabase
- Jalankan migrasi SQL:
  - `supabase/migrations/0001_init.sql`
  - `supabase/migrations/0002_storage.sql`
  - `supabase/migrations/0003_affan_super_admin.sql`
- Isi env vars di file `.env` (lihat template di repo).

## Dependencies (yt-dlp + ffmpeg)
Fitur **Upload YouTube → MP3** dan **Download MP4** butuh `yt-dlp` dan `ffmpeg` tersedia di server.

- Cara termudah: pastikan keduanya ada di PATH.
- Jika tidak di PATH, set env:
  - `YT_DLP_PATH` (path ke `yt-dlp` / `yt-dlp.exe`)
  - `FFMPEG_PATH` (path ke folder `ffmpeg/bin` atau ke binary `ffmpeg`)

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
