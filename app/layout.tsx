import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/toaster'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: 'Prolink',
  description: 'Rede social profissional Prolink',
  generator: 'v0.app',
  icons: {
    icon: '/prolink-favicon.png',
    shortcut: '/prolink-favicon.png',
    apple: '/prolink-favicon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        {children}
        <Analytics />
        <Toaster />
      </body>
    </html>
  )
}
