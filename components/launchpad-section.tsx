'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, MapPin, Radio, Satellite } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { BounceLetters, Bubble, Magnetic, Pop, Smiley, Sparkle, Stagger, StaggerItem, StickerPop, Tilt } from '@/components/brutal/ui'
import { fetchLaunchData, type Launch } from '@/lib/launches'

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
  return <div className="nb-card animate-pulse"><div className="nb-line-b h-48 bg-black/10" /><div className="space-y-4 p-5"><div className="h-3 w-1/3 rounded bg-black/15" /><div className="h-6 w-4/5 rounded bg-black/15" /><div className="h-10 rounded-full bg-black/10" /><div className="h-12 rounded bg-black/10" /></div></div>
}

const CARD_COLORS = ['nb-pink', 'nb-teal', 'nb-yellow', 'nb-blue', 'nb-orange']

function LaunchCard({ launch, onOpen, index }: { launch: Launch; onOpen: (launch: Launch) => void; index: number }) {
  const status = launch.status?.name || 'Go for Launch'
  const provider = launch.launch_service_provider?.name || 'Unknown Provider'
  const description = launch.mission?.description || 'Mission summary unavailable. Telemetry will update when details are published.'

  return (
    <button type="button" onClick={() => onOpen(launch)} className="nb-card nb-shadow nb-lift nb-focus group flex h-full w-full flex-col text-left">
      <div className="nb-line-b relative flex h-32 w-full items-center justify-center overflow-hidden bg-[var(--nb-ink)] sm:h-48">
        {launch.image ? <img src={launch.image} alt={`${launch.name} mission`} className="nb-photo h-full w-full object-cover" /> : <Satellite aria-hidden="true" className="h-12 w-12 text-[var(--nb-paper)]" />}
        <div className="nb-kicker absolute right-3 top-3 flex items-center gap-2 rounded-full border-[2.5px] border-[var(--nb-ink)] bg-[var(--nb-yellow)] px-2.5 py-1 text-[10px]"><span className="h-2 w-2 animate-pulse rounded-full bg-[var(--nb-ink)]" />{status}</div>
      </div>
      <div className={`nb-line-b px-4 py-2 sm:px-5 ${CARD_COLORS[index % CARD_COLORS.length]}`}>
        <p className="nb-kicker truncate">{provider}</p>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:gap-4 sm:p-5">
        <h3 className="nb-display line-clamp-2 min-h-12 text-xl leading-[1.2]">{launch.name}</h3>
        <div className="nb-kicker self-start rounded-full border-[2.5px] border-[var(--nb-ink)] bg-[var(--nb-paper)] px-3 py-1.5 transition-colors group-hover:bg-[var(--nb-yellow)]">{formatIst(launch.net)}</div>
        <div className="nb-small flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>{launch.pad?.name || 'Launch pad pending'}{launch.pad?.location?.name ? ` · ${launch.pad.location.name}` : ''}</span></div>
        <p className="nb-small hidden line-clamp-3 opacity-80 sm:block">{description}</p>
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
      const data = await fetchLaunchData()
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

  return <section id="launchpad" className="flex scroll-mt-24 flex-col gap-4 lg:gap-6">
    <Pop className="nb-card nb-teal nb-shadow relative grid gap-4 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-end">
      <div className="space-y-4">
        <div className="nb-pill min-h-0 self-start py-1.5"><Radio className="h-4 w-4 animate-pulse" aria-hidden="true" />[Live Telemetry]</div>
        <h2 className="nb-display text-5xl md:text-7xl lg:text-8xl"><BounceLetters text="Launchpad" delay={0.15} /></h2>
        <p className="nb-small max-w-xl">Upcoming missions, launch windows, and orbital hardware in motion.</p>
      </div>
      <div className="flex flex-col items-start gap-4 md:items-end">
        <StickerPop className="hidden md:block" rotate={8} delay={0.5}><Bubble><Smiley className="size-7" /></Bubble></StickerPop>
        <Magnetic strength={0.25}><button onClick={loadLaunches} disabled={loading} className="nb-pill nb-yellow"><Loader2 className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />Refresh_Data</button></Magnetic>
      </div>
    </Pop>

    {error && <div role="alert" className="nb-card nb-pink nb-kicker px-4 py-3">[ERROR] {error}</div>}

    {loading ? (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">{Array.from({ length: 9 }, (_, index) => <LaunchSkeleton key={index} />)}</div>
    ) : (
      <Stagger key={launches.map((launch) => launch.id).join()} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {launches.map((launch, index) => <StaggerItem key={launch.id} className="h-full"><Tilt className="h-full" max={6}><LaunchCard launch={launch} index={index} onOpen={setSelectedLaunch} /></Tilt></StaggerItem>)}
      </Stagger>
    )}

    <Dialog open={Boolean(selectedLaunch)} onOpenChange={(open) => !open && setSelectedLaunch(null)}>
      <DialogContent className="nb-dialog max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] gap-0 overflow-y-auto rounded-2xl border-[2.5px] border-[var(--nb-ink)] bg-[var(--nb-paper)] p-0 font-[family-name:var(--font-archivo)] text-[var(--nb-ink)] shadow-[8px_8px_0_var(--nb-ink)] sm:max-h-[90vh]">
        <DialogHeader className="nb-line-b nb-orange p-5 pr-16">
          <DialogTitle className="nb-display text-left text-2xl leading-[1.05]">{selectedLaunch?.name}</DialogTitle>
          <DialogDescription className="nb-kicker text-left text-[var(--nb-ink)]">{selectedLaunch?.launch_service_provider?.name || 'Unknown Provider'} // {selectedLaunch?.status?.name || 'Status unavailable'}</DialogDescription>
        </DialogHeader>
        {selectedLaunch && <div className="space-y-4 p-5 text-sm">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="nb-card nb-yellow p-4"><dt className="nb-kicker mb-1">Launch Window</dt><dd className="nb-small">{formatIst(selectedLaunch.net)}</dd></div>
            <div className="nb-card nb-teal p-4"><dt className="nb-kicker mb-1">Location</dt><dd className="nb-small">{selectedLaunch.pad?.name || 'Pad pending'}{selectedLaunch.pad?.location?.name ? ` · ${selectedLaunch.pad.location.name}` : ''}</dd></div>
          </dl>
          <div className="nb-card p-4"><h3 className="nb-kicker mb-2 flex items-center gap-2"><Sparkle className="size-4" fill="var(--nb-pink)" />Mission Brief</h3><p className="nb-small">{selectedLaunch.mission?.description || 'Mission details have not been published yet.'}</p></div>
        </div>}
      </DialogContent>
    </Dialog>
  </section>
}

export default LaunchpadSection
