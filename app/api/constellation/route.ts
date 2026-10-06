import { readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { compactOmm, OMM_FIELDS, type ConstellationPayload } from '@/lib/mesh/omm'

// CelesTrak updates GP data every 2 hours and refuses repeat downloads of the same group within that window
// (it answers with a plain-text "has not updated" message), so successful downloads are kept in memory and
// the response is cached at the CDN for the same period.
const REFRESH_MS = 2 * 60 * 60 * 1000

const SOURCES = [
  {
    name: 'CelesTrak supplemental GP — SpaceX-provided Starlink ephemerides',
    url: 'https://celestrak.org/NORAD/elements/supplemental/sup-gp.php?FILE=starlink&FORMAT=json',
  },
  {
    name: 'CelesTrak GP — Starlink group (public catalogue)',
    url: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=json',
  },
]

// The last good download is kept in memory and in the OS temp dir, so a restart inside the 2-hour
// window (when CelesTrak refuses a new download) can still serve real data.
const CACHE_FILE = join(tmpdir(), 'anshchhari-starlink-omm.json')
let lastGood: ConstellationPayload | null = null
// After a refused or failed download, don't hammer CelesTrak (or keep visitors waiting) for a while.
const RETRY_AFTER_FAILURE_MS = 10 * 60 * 1000
let retryAfter = 0

async function readCache(): Promise<ConstellationPayload | null> {
  try {
    return JSON.parse(await readFile(CACHE_FILE, 'utf8')) as ConstellationPayload
  } catch {
    return null
  }
}

async function download(): Promise<ConstellationPayload | null> {
  for (const source of SOURCES) {
    try {
      const response = await fetch(source.url, { cache: 'no-store', signal: AbortSignal.timeout(90_000), headers: { Accept: 'application/json' } })
      if (!response.ok) continue
      const text = await response.text()
      if (!text.trimStart().startsWith('[')) continue // rate-limit / maintenance notice instead of data
      const records = JSON.parse(text) as Record<string, unknown>[]
      const usable = records.filter((r) => r.EPOCH && r.MEAN_MOTION && r.OBJECT_NAME)
      if (usable.length === 0) continue
      return { source: source.name, sourceUrl: source.url, fetchedAt: new Date().toISOString(), fields: OMM_FIELDS, rows: compactOmm(usable) }
    } catch {
      // try the next source
    }
  }
  return null
}

function respond(payload: ConstellationPayload, maxAgeSeconds: number) {
  return Response.json(payload, {
    headers: { 'Cache-Control': `public, s-maxage=${Math.max(60, Math.round(maxAgeSeconds))}, stale-while-revalidate=86400` },
  })
}

export async function GET() {
  lastGood ??= await readCache()
  const age = lastGood ? Date.now() - Date.parse(lastGood.fetchedAt) : Infinity
  if (lastGood && age < REFRESH_MS) return respond(lastGood, (REFRESH_MS - age) / 1000)

  const fresh = Date.now() >= retryAfter ? await download() : null
  if (!fresh) retryAfter = Math.max(retryAfter, Date.now() + RETRY_AFTER_FAILURE_MS)
  if (fresh) {
    lastGood = fresh
    await writeFile(CACHE_FILE, JSON.stringify(fresh)).catch(() => {})
    return respond(fresh, REFRESH_MS / 1000)
  }
  // Upstream unavailable or rate-limited: keep serving the last good download if there is one.
  if (lastGood) return respond(lastGood, 600)
  return Response.json({ error: 'Orbital data source unavailable or rate-limited. Try again later.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
}
