import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const response = await fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=json', {
      headers: { Accept: 'application/json' },
      next: { revalidate: 900 },
    })
    if (!response.ok) return NextResponse.json({ error: 'CelesTrak unavailable' }, { status: 502 })
    const data = await response.json()
    return NextResponse.json(Array.isArray(data) ? data : [])
  } catch {
    return NextResponse.json({ error: 'Satellite feed unavailable' }, { status: 502 })
  }
}
