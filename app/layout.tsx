import type { Metadata, Viewport } from 'next'
import { Archivo, Archivo_Black, Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google'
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

const archivo = Archivo({
  subsets: ["latin"],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-archivo'
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: '400',
  variable: '--font-archivo-black'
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
  themeColor: '#121212',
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
      <body className={`${plusJakarta.variable} ${geistMono.variable} ${archivo.variable} ${archivoBlack.variable} font-sans antialiased bg-black text-foreground`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personStructuredData).replace(/</g, '\\u003c'),
          }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
