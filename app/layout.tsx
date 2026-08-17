import type { Metadata, Viewport } from 'next'
import { Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({ 
  subsets: ["latin"],
  variable: '--font-jakarta'
});

const geistMono = Geist_Mono({ 
  subsets: ["latin"],
  variable: '--font-geist-mono'
});

export const metadata: Metadata = {
  title: 'Ansh Chhari | Medical Student • AI • Robotics • Space',
  description: 'Exploring AI, space systems, robotics, and thoughtful technology. A futuristic personal universe.',
  generator: 'v0.app',
  keywords: ['medical student', 'AI', 'space systems', 'robotics', 'aerospace', 'technology', 'portfolio', 'cinematic'],
  authors: [{ name: 'Ansh Chhari' }],
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${plusJakarta.variable} ${geistMono.variable} font-sans antialiased bg-black text-foreground`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
