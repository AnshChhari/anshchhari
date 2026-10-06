export interface Launch {
  id: string
  name: string
  status?: { name?: string }
  image?: string | null
  launch_service_provider?: { name?: string; type?: string }
  net: string
  pad?: { name?: string; location?: { name?: string } }
  mission?: { description?: string | null; type?: string | null }
  webcast_live?: boolean
  webcast_live_url?: string | null
  image_url?: string | null
  vidURLs?: unknown[]
  infoURLs?: unknown[]
}

export const LL2_UPCOMING_URL = 'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=15&mode=detailed'

// Prefer the cached same-origin proxy (shares one rate-limit budget across visitors);
// fall back to calling Launch Library directly if the proxy is unavailable.
export async function fetchLaunchData(): Promise<{ results?: Launch[] }> {
  try {
    const response = await fetch('/api/launches')
    if (!response.ok) throw new Error(`proxy ${response.status}`)
    return await response.json()
  } catch {
    const response = await fetch(LL2_UPCOMING_URL)
    if (!response.ok) throw new Error('Telemetry request was rate-limited or unavailable.')
    return await response.json()
  }
}
