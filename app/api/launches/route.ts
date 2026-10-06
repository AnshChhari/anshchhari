import { LL2_UPCOMING_URL } from '@/lib/launches'

// Launch Library allows ~15 anonymous requests/hour per IP, so cache upstream for 10 minutes.
const REVALIDATE_SECONDS = 600

export async function GET() {
  try {
    const response = await fetch(LL2_UPCOMING_URL, { next: { revalidate: REVALIDATE_SECONDS } })
    if (!response.ok) return Response.json({ error: `Upstream ${response.status}` }, { status: 502 })
    const data = await response.json()
    return Response.json(
      { results: data.results || [] },
      { headers: { 'Cache-Control': `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=3600` } },
    )
  } catch {
    return Response.json({ error: 'Upstream unavailable' }, { status: 502 })
  }
}
