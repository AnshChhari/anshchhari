import { NextResponse } from 'next/server'

const safeHttps = (value: unknown) => typeof value === 'string' && value.startsWith('https://') ? value : ''

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q')?.trim()
  if (!query) return NextResponse.json({ photos: [] })
  try {
    const response = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`, { next: { revalidate: 86400 } })
    if (!response.ok) throw new Error('NASA Images unavailable')
    const data = await response.json()
    const photos = (data.collection?.items || []).slice(0, 12).map((item: { data?: Array<{ nasa_id?: string; title?: string; description?: string; date_created?: string; photographer?: string }>; links?: Array<{ href?: string }> }) => { const record = item.data?.[0]; const imageUrl = safeHttps(item.links?.[0]?.href); return { id: record?.nasa_id || imageUrl, title: record?.title || `${query} NASA archive image`, description: record?.description, date: record?.date_created?.slice(0, 10), source: 'NASA IMAGES', credit: record?.photographer, href: imageUrl, imageUrl } }).filter((photo: { imageUrl: string }) => Boolean(photo.imageUrl))
    return NextResponse.json({ photos }, { headers: { 'Cache-Control': 's-maxage=86400, stale-while-revalidate=604800' } })
  } catch {
    return NextResponse.json({ photos: [] }, { status: 200 })
  }
}
