import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const date = new URL(request.url).searchParams.get('date')
    const query = new URLSearchParams({ api_key: 'DEMO_KEY' })
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) query.set('date', date)
    const response = await fetch(`https://api.nasa.gov/planetary/apod?${query.toString()}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Ansh-Space-Observatory/1.0' },
      next: { revalidate: 1800 },
    })
    if (!response.ok) throw new Error(`NASA returned ${response.status}`)
    const data = await response.json()
    return NextResponse.json(data, { headers: { 'Cache-Control': 's-maxage=1800, stale-while-revalidate=7200' } })
  } catch {
    return NextResponse.json({ error: 'NASA APOD feed unavailable' }, { status: 502 })
  }
}
