import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { APP_NAME } from '@/lib/config'
import { SiteGate } from '@/components/SiteGate'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: 'Streaming MP3 dan download MP4 dengan role Super Admin vs User.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-dvh bg-black text-white antialiased`}>
        <SiteGate>{children}</SiteGate>
      </body>
    </html>
  );
}
