import type { Metadata, Viewport } from 'next'
import { Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { ThemeToggle } from '@/components/theme-toggle'
import './globals.css'

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

const personStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': 'https://anshchhari.vercel.app/#person',
  name: 'Ansh Chhari',
  url: 'https://anshchhari.vercel.app',
  sameAs: ['https://github.com/AnshChhari'],
}

export const metadata: Metadata = {
  title: 'Ansh Chhari | Medical Student • AI • Robotics • Space',
  description: 'A science-minded field notebook exploring artificial intelligence, satellite networks, brain-computer interfaces, philosophy, and psychology.',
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
  themeColor: '#d3c6ad',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistMono.variable} font-sans antialiased bg-[var(--nb-page)] text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(personStructuredData).replace(/</g, '\\u003c'),
            }}
          />
          {children}
          <ThemeToggle />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
