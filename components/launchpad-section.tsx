'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, MapPin, Radio, Satellite } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Launch {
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
  vidURLs?: string[]
  infoURLs?: string[]
}

const API_URL = 'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=15&mode=detailed'

function formatIst(date: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(date)).replace(',', ' |').toUpperCase() + ' IST'
}

function LaunchSkeleton() {
  return <div className="animate-pulse overflow-hidden rounded-sm border border-zinc-800 bg-zinc-950"><div className="h-48 bg-zinc-900" /><div className="space-y-4 p-5"><div className="h-3 w-1/3 bg-zinc-800" /><div className="h-6 w-4/5 bg-zinc-800" /><div className="h-10 bg-zinc-900" /><div className="h-12 bg-zinc-900" /></div></div>
}

function LaunchCard({ launch, onOpen }: { launch: Launch; onOpen: (launch: Launch) => void }) {
  const status = launch.status?.name || 'Go for Launch'
  const provider = launch.launch_service_provider?.name || 'Unknown Provider'
  const description = launch.mission?.description || 'Mission summary unavailable. Telemetry will update when details are published.'

  return (
    <button type="button" onClick={() => onOpen(launch)} className="group block w-full overflow-hidden rounded-sm border border-zinc-800 bg-zinc-950 text-left transition-colors hover:border-emerald-500/50">
      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-black">
        {launch.image ? <img src={launch.image} alt={`${launch.name} mission`} className="h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" /> : <Satellite aria-hidden="true" className="h-12 w-12 text-zinc-800" />}
        <div className="absolute right-3 top-3 flex items-center gap-2 border border-zinc-700 bg-black/90 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />{status}</div>
      </div>
      <div className="space-y-4 p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">{provider}</p>
        <h3 className="line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-white">{launch.name}</h3>
        <div className="border border-emerald-500/50 bg-emerald-500/5 px-3 py-2 font-mono text-xs uppercase tracking-wide text-emerald-400">{formatIst(launch.net)}</div>
        <div className="flex gap-2 text-xs leading-5 text-zinc-400"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600" aria-hidden="true" /><span>{launch.pad?.name || 'Launch pad pending'}{launch.pad?.location?.name ? ` · ${launch.pad.location.name}` : ''}</span></div>
        <p className="line-clamp-3 text-sm leading-6 text-zinc-500">{description}</p>
      </div>
    </button>
  )
}

export function LaunchpadSection() {
  const [launches, setLaunches] = useState<Launch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedLaunch, setSelectedLaunch] = useState<Launch | null>(null)

  const loadLaunches = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Telemetry request was rate-limited or unavailable.')
      const data = await response.json()
      const now = new Date()
      const futureLaunches = (data.results || []).filter((launch: Launch) => {
        const isPast = new Date(launch.net) < now
        const isSuccessful = launch.status?.name?.toLowerCase().includes('successful')
        return !isPast && !isSuccessful
      })
      setLaunches(futureLaunches.slice(0, 9))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Telemetry unavailable. Try again shortly.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadLaunches() }, [loadLaunches])

  return <section id="launchpad" className="scroll-mt-24 border-t border-white/10 bg-black px-4 py-16 sm:px-6 sm:py-20 md:py-28">
    <div className="mx-auto max-w-6xl">
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-400"><Radio className="h-4 w-4" aria-hidden="true" />[Live Telemetry]</div>
          <h2 className="text-3xl font-semibold tracking-tight text-white md:text-5xl">Launchpad</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-500">Upcoming missions, launch windows, and orbital hardware in motion.</p>
        </div>
        <button onClick={loadLaunches} disabled={loading} className="inline-flex min-h-11 items-center gap-2 self-start border border-zinc-700 px-4 py-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-400 disabled:cursor-wait disabled:opacity-60"><Loader2 className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />Refresh_Data</button>
      </div>
      {error && <div role="alert" className="mb-6 border border-zinc-700 bg-zinc-950 px-4 py-3 font-mono text-xs text-zinc-400">[ERROR] {error}</div>}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">{loading ? Array.from({ length: 9 }, (_, index) => <LaunchSkeleton key={index} />) : launches.map((launch) => <LaunchCard key={launch.id} launch={launch} onOpen={setSelectedLaunch} />)}</div>
      <Dialog open={Boolean(selectedLaunch)} onOpenChange={(open) => !open && setSelectedLaunch(null)}><DialogContent className="max-h-[90vh] overflow-y-auto border-zinc-800 bg-zinc-950 text-zinc-100"><DialogHeader><DialogTitle className="pr-6 text-left text-2xl text-white">{selectedLaunch?.name}</DialogTitle><DialogDescription className="text-left font-mono text-xs uppercase tracking-widest text-emerald-400">{selectedLaunch?.launch_service_provider?.name || 'Unknown Provider'} // {selectedLaunch?.status?.name || 'Status unavailable'}</DialogDescription></DialogHeader>{selectedLaunch && <div className="space-y-5 text-sm"><dl className="grid gap-4 sm:grid-cols-2"><div><dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-600">Launch Window</dt><dd className="mt-1 text-zinc-300">{formatIst(selectedLaunch.net)}</dd></div><div><dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-600">Location</dt><dd className="mt-1 text-zinc-300">{selectedLaunch.pad?.name || 'Pad pending'}{selectedLaunch.pad?.location?.name ? ` · ${selectedLaunch.pad.location.name}` : ''}</dd></div></dl><div><h3 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-zinc-600">Mission Brief</h3><p className="leading-6 text-zinc-400">{selectedLaunch.mission?.description || 'Mission details have not been published yet.'}</p></div><div className="flex flex-wrap gap-3">{[...(selectedLaunch.vidURLs || []), ...(selectedLaunch.infoURLs || [])].slice(0, 4).map((url) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="border border-zinc-700 px-3 py-2 font-mono text-xs uppercase tracking-widest text-zinc-300 hover:border-emerald-500 hover:text-emerald-400">Open mission link</a>)}</div></div>}</DialogContent></Dialog>
    </div>
  </section>
}

export default LaunchpadSection
