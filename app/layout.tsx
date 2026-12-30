import type { Metadata, Viewport } from 'next'
import { Geist_Mono, VT323 } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

const vt323 = VT323({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-vt323',
})

const personStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': 'https://anshchhari.vercel.app/#person',
  name: 'Ansh Chhari',
  url: 'https://anshchhari.vercel.app',
  sameAs: ['https://github.com/AnshChhari'],
}

export const metadata: Metadata = {
  title: 'Ansh Chhari | Field Console — AI, Space, Brain Signals',
  description: 'A field console for a 17-year-old tinkerer: research papers, live Starlink mesh routing, real EEG brain-signal analysis, launch windows, and lectures worth sitting with.',
  generator: 'v0.app',
  keywords: ['medical student', 'AI', 'space systems', 'robotics', 'aerospace', 'brain-computer interface', 'Starlink', 'EEG', 'portfolio', 'field console'],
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
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#030605' },
    { media: '(prefers-color-scheme: light)', color: '#e6e2d1' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${geistMono.variable} ${vt323.variable} bg-[var(--nb-page)]`}>
      <body className="font-sans antialiased bg-[var(--nb-page)] text-foreground">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(personStructuredData).replace(/</g, '\\u003c'),
            }}
          />
          {children}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
