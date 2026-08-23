import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Deploy 101 — Dari Git ke Vercel · by PindAI',
  description:
    'Slide interaktif 3D: cara deploy website dari nol, mulai dari install Git & GitHub Desktop, login, push ke GitHub, sampai deployment selesai di Vercel. Dibuat oleh PindAI.',
  applicationName: 'Deploy 101',
  authors: [{ name: 'PindAI' }],
  creator: 'PindAI',
  publisher: 'PindAI',
  keywords: [
    'git',
    'github',
    'github desktop',
    'vercel',
    'deploy',
    'tutorial',
    'next.js',
  ],
}

export const viewport: Viewport = {
  themeColor: '#05060a',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-dvh bg-ink-950 antialiased">{children}</body>
    </html>
  )
}
