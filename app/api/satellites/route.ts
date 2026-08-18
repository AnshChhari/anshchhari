import { NextResponse } from 'next/server'

const GROUPS = ['starlink', 'oneweb', 'iridium', 'gps-ops', 'weather']

export async function GET() {
  const results = await Promise.allSettled(
    GROUPS.map(async (group) => {
      const response = await fetch(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=json`, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Ansh-Chhari-Space-Telemetry/1.0',
        },
        next: { revalidate: 900 },
      })
      if (!response.ok) throw new Error(`CelesTrak ${group} returned ${response.status}`)
      return response.json()
    }),
  )

  const satellites = results
    .filter((result): result is PromiseFulfilledResult<unknown> => result.status === 'fulfilled')
    .flatMap((result) => (Array.isArray(result.value) ? result.value : []))
    .filter((satellite): satellite is Record<string, unknown> => Boolean(satellite && typeof satellite === 'object'))

  if (satellites.length === 0) {
    return NextResponse.json({ error: 'Satellite feed unavailable' }, { status: 502 })
  }

  return NextResponse.json(satellites, { headers: { 'Cache-Control': 's-maxage=900, stale-while-revalidate=3600' } })
}
