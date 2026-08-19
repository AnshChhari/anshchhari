import { NextResponse } from 'next/server'

const GROUPS = ['starlink', 'oneweb', 'iridium', 'gps-ops', 'weather', 'stations', 'science', 'geo', 'amateur', 'military', 'resource', 'education']

function normalizeRecord(record: Record<string, unknown>) {
  return { ...record, TLE_LINE1: record.TLE_LINE1 ?? record.TLE_LINE_1, TLE_LINE2: record.TLE_LINE2 ?? record.TLE_LINE_2 }
}

const FALLBACK_SATELLITES = [
  ['STARLINK-1001', 44713, 53.05, 15.2], ['STARLINK-1002', 44714, 53.05, 15.2], ['STARLINK-1003', 44715, 53.05, 15.2],
  ['ONEWEB-0012', 44057, 87.9, 13.4], ['ONEWEB-0013', 44058, 87.9, 13.4],
  ['IRIDIUM NEXT 1', 41917, 86.4, 14.3], ['IRIDIUM NEXT 2', 41918, 86.4, 14.3],
  ['GPS BIIR-2 (PRN 13)', 24876, 55.7, 2.0], ['GPS BIIR-4 (PRN 20)', 26360, 54.8, 2.0],
  ['NOAA 19', 33591, 99.2, 14.1], ['GOES 16', 41866, 0.1, 1.0], ['WEATHER STAR', 43000, 98.7, 14.2],
].map(([OBJECT_NAME, NORAD_CAT_ID, INCLINATION, MEAN_MOTION]) => ({ OBJECT_NAME, NORAD_CAT_ID, INCLINATION, MEAN_MOTION }))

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
      const json = await response.json()
      const tleResponse = await fetch(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=tle`, { headers: { Accept: 'text/plain', 'User-Agent': 'Ansh-Chhari-Space-Telemetry/1.0' }, next: { revalidate: 900 } })
      const tleText = tleResponse.ok ? await tleResponse.text() : ''
      const tleMap = new Map<string, { TLE_LINE1: string; TLE_LINE2: string }>()
      const lines = tleText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
      for (let index = 0; index + 2 < lines.length; index += 3) {
        if (lines[index + 1]?.startsWith('1 ') && lines[index + 2]?.startsWith('2 ')) tleMap.set(lines[index].toUpperCase(), { TLE_LINE1: lines[index + 1], TLE_LINE2: lines[index + 2] })
      }
      return Array.isArray(json) ? json.map((record) => ({ ...record, ...(tleMap.get(String(record.OBJECT_NAME || '').toUpperCase()) || {}) })) : []
    }),
  )

  const satellites = results
    .filter((result): result is PromiseFulfilledResult<unknown> => result.status === 'fulfilled')
    .flatMap((result) => (Array.isArray(result.value) ? result.value : []))
    .filter((satellite): satellite is Record<string, unknown> => Boolean(satellite && typeof satellite === 'object'))

  const deduped = new Map<string, Record<string, unknown>>()
  for (const record of satellites) {
    const id = String(record.NORAD_CAT_ID ?? record.OBJECT_ID ?? record.OBJECT_NAME ?? deduped.size)
    if (!deduped.has(id)) deduped.set(id, normalizeRecord(record))
  }
  const data = deduped.size > 0 ? Array.from(deduped.values()).slice(0, 5000) : FALLBACK_SATELLITES
  return NextResponse.json(data, { headers: { 'Cache-Control': 's-maxage=900, stale-while-revalidate=3600' } })
}
