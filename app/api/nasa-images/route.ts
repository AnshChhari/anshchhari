import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q')?.trim()
  if (!query) return NextResponse.json({ photos: [] })
  try {
    const response = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`, { next: { revalidate: 86400 } })
    if (!response.ok) throw new Error('NASA Images unavailable')
    const data = await response.json()
    const photos = (data.collection?.items || []).slice(0, 3).map((item: { data?: Array<{ title?: string; description?: string }>; links?: Array<{ href?: string }> }) => ({ title: item.data?.[0]?.title || `${query} NASA archive image`, description: item.data?.[0]?.description, href: item.links?.[0]?.href })).filter((photo: { href?: string }) => Boolean(photo.href))
    return NextResponse.json({ photos }, { headers: { 'Cache-Control': 's-maxage=86400, stale-while-revalidate=604800' } })
  } catch {
    return NextResponse.json({ photos: [] }, { status: 200 })
  }
}
