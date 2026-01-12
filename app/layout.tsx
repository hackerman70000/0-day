import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '0-day',
  description: 'Flashcards for cybersecurity engineering thesis defense',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pl">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}
