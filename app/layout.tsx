import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NewsGator - News Aggregation Platform',
  description: 'Production-ready news aggregation platform with automated content ingestion, trust scoring, and community features',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
