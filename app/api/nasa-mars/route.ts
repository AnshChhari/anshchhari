import { NextResponse } from 'next/server'

const API_KEY = process.env.NEXT_PUBLIC_NASA_API_KEY || 'DEMO_KEY'
const safeHttps = (value: unknown) => { if (typeof value !== 'string') return ''; try { const url = new URL(value); if (url.protocol === 'https:') return url.toString(); if (url.protocol === 'http:' && (url.hostname === 'mars.nasa.gov' || url.hostname.endsWith('.nasa.gov'))) { url.protocol = 'https:'; return url.toString() } } catch {} return '' }

export async function GET() {
  try {
    const response = await fetch(`https://api.nasa.gov/mars-photos/api/v1/rovers/curiosity/photos?sol=1000&camera=fhaz&api_key=${encodeURIComponent(API_KEY)}`, { next: { revalidate: 86400 } })
    if (!response.ok) throw new Error('NASA Mars unavailable')
    const data = await response.json()
    const photos = Array.isArray(data.photos) ? data.photos.slice(0, 24).map((photo: { id: number; img_src?: string; earth_date?: string; camera?: { full_name?: string }; rover?: { name?: string } }) => ({ id: String(photo.id), title: `${photo.rover?.name || 'Mars Rover'} // ${photo.camera?.full_name || 'Surface Camera'}`, imageUrl: safeHttps(photo.img_src), date: photo.earth_date, source: 'MARS ROVER' })).filter((photo: { imageUrl: string }) => photo.imageUrl) : []
    return NextResponse.json({ photos })
  } catch { return NextResponse.json({ photos: [] }, { status: 502 }) }
}
