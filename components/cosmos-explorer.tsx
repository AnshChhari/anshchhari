'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarDays, ChevronRight, ImageIcon, Loader2, Search, X } from 'lucide-react'

type MediaItem = { id: string; title: string; description?: string; imageUrl: string; date?: string; source: string; credit?: string; href?: string }
type Tab = 'images' | 'apollo'

const APOLLO = [
  ['Apollo 11', '1969-07-16', 'First crewed lunar landing', 'apollo 11'],
  ['Apollo 12', '1969-11-14', 'Precision landing at Oceanus Procellarum', 'apollo 12'],
  ['Apollo 13', '1970-04-11', 'Safely returned after an onboard anomaly', 'apollo 13'],
  ['Apollo 14', '1971-01-31', 'Fra Mauro highlands exploration', 'apollo 14'],
  ['Apollo 15', '1971-07-26', 'First lunar rover mission', 'apollo 15'],
  ['Apollo 16', '1972-04-16', 'Descartes Highlands exploration', 'apollo 16'],
  ['Apollo 17', '1972-12-07', 'Final Apollo lunar surface mission', 'apollo 17'],
].map(([name, date, summary, query]) => ({ name, date, summary, query }))

function SkeletonCard() { return <div className="overflow-hidden border border-zinc-800 bg-zinc-950"><div className="aspect-[4/3] animate-pulse bg-zinc-900" /><div className="space-y-3 p-4"><div className="h-3 w-2/3 animate-pulse bg-zinc-800" /><div className="h-3 w-full animate-pulse bg-zinc-900" /></div></div> }

export function CosmosExplorer() {
  const [tab, setTab] = useState<Tab>('apollo')
  const [items, setItems] = useState<MediaItem[]>([])
  const [selected, setSelected] = useState<MediaItem | null>(null)
  const [query, setQuery] = useState('nebula')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({})

  const load = useCallback(async (activeTab: Tab, search = query) => {
    setLoading(true); setError(''); setItems([]); setLoadedImages({})
    try {
      const endpoint = `/api/nasa-images?q=${encodeURIComponent(activeTab === 'apollo' ? (search || APOLLO[0]?.query || 'apollo') : search)}`
      const response = await fetch(`${endpoint}${endpoint.includes('?') ? '&' : '?'}refresh=${Date.now()}`, { cache: 'no-store' })
      if (!response.ok) throw new Error('NASA feed unavailable')
      const data = await response.json()
      setItems(data.photos || [])
    } catch { setError('NASA media feed unavailable. Try refreshing the collection.') } finally { setLoading(false) }
  }, [query])

  useEffect(() => { load(tab) }, [tab, load])

  const filteredApollo = useMemo(() => APOLLO, [])
  return <section id="cosmos-explorer" className="scroll-mt-24 border-t border-zinc-900 bg-black px-4 py-16 sm:px-6 md:py-24">
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col gap-5 border-b border-zinc-800 pb-6 lg:flex-row lg:items-end lg:justify-between"><div><p className="mb-3 font-mono text-xs uppercase tracking-widest text-emerald-400">[NASA OPEN ARCHIVES]</p><h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">COSMOS EXPLORER</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">Verified imagery from NASA&apos;s public archives, organized by mission, instrument, and discovery.</p></div><button type="button" onClick={() => load(tab)} className="inline-flex min-h-11 items-center justify-center gap-2 border border-zinc-700 px-4 py-2 font-mono text-xs uppercase tracking-widest text-zinc-300 hover:border-emerald-500 hover:text-emerald-400"><Loader2 className={loading ? 'size-4 animate-spin' : 'hidden'} /> REFRESH COLLECTION</button></div>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="NASA media categories">{[['images','NASA IMAGES'],['apollo','APOLLO ARCHIVE']].map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value as Tab)} className={`min-h-11 border px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${tab === value ? 'border-emerald-400 bg-emerald-400/10 text-emerald-300' : 'border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'}`}>{label}</button>)}</div>
      {tab === 'images' && <form onSubmit={(event) => { event.preventDefault(); load('images', query) }} className="mb-6 flex max-w-xl gap-2"><label className="flex min-h-11 flex-1 items-center gap-3 border border-zinc-800 px-3"><Search className="size-4 text-zinc-500" aria-hidden="true" /><span className="sr-only">Search NASA images</span><input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full bg-transparent font-mono text-xs uppercase tracking-widest text-zinc-300 outline-none placeholder:text-zinc-600" placeholder="SEARCH NASA ARCHIVE" /></label><button className="min-h-11 border border-zinc-700 px-4 font-mono text-xs uppercase tracking-widest text-zinc-300 hover:border-emerald-500">SEARCH</button></form>}
      {tab === 'apollo' && <div className="mb-6 grid gap-2 overflow-x-auto sm:grid-cols-2 lg:grid-cols-4">{filteredApollo.map((mission) => <button key={mission.name} type="button" onClick={() => { setQuery(mission.query); setTab('apollo'); load('apollo', mission.query) }} className="border border-zinc-800 bg-zinc-950 p-3 text-left hover:border-emerald-500/60"><p className="font-semibold text-white">{mission.name}</p><p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-zinc-600">{mission.date}</p><p className="mt-2 text-xs leading-5 text-zinc-500">{mission.summary}</p></button>)}</div>}
      {error && <div role="alert" className="mb-6 border border-red-500/30 bg-zinc-950 p-4 font-mono text-xs text-red-300">[ERROR] {error}</div>}
      {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <SkeletonCard key={index} />)}</div> : items.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((item) => <button key={item.id} type="button" onClick={() => setSelected(item)} className="group overflow-hidden border border-zinc-800 bg-zinc-950 text-left hover:border-emerald-500/60"><div className="relative aspect-[4/3] overflow-hidden bg-zinc-900">{!loadedImages[item.id] && <div className="absolute inset-0 animate-pulse bg-zinc-800" aria-hidden="true" />}<img src={item.imageUrl} alt={item.title} className={`relative h-full w-full object-cover transition-opacity duration-300 ${loadedImages[item.id] ? 'opacity-100' : 'opacity-0'}`} loading="lazy" onLoad={() => setLoadedImages((current) => ({ ...current, [item.id]: true }))} onError={() => setLoadedImages((current) => ({ ...current, [item.id]: false }))} /></div><div className="p-4"><p className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">{item.source}{item.date ? ` // ${item.date}` : ''}</p><h3 className="mt-2 line-clamp-2 font-semibold text-white">{item.title}</h3><p className="mt-2 line-clamp-2 text-xs leading-5 text-zinc-500">{item.description || 'Open verified archive record for context.'}</p><span className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500">VIEW RECORD <ChevronRight className="size-3" /></span></div></button>)}</div> : <div className="border border-dashed border-zinc-800 p-12 text-center"><ImageIcon className="mx-auto size-6 text-zinc-700" /><p className="mt-3 font-mono text-xs uppercase tracking-widest text-zinc-600">No verified imagery returned</p></div>}
    </div>
    {selected && <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/85 p-2 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Media detail"><div className="max-h-[calc(100dvh-1rem)] w-full max-w-4xl overflow-y-auto border border-zinc-800 bg-zinc-950 sm:max-h-[90vh]"><div className="flex justify-end p-3"><button type="button" onClick={() => setSelected(null)} aria-label="Close media detail" className="inline-flex size-11 items-center justify-center rounded-md border border-zinc-700 text-zinc-300 transition-colors hover:border-emerald-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"><X className="size-5" /></button></div><img src={selected.imageUrl} alt={selected.title} className="max-h-[60vh] w-full object-contain" /><div className="space-y-3 p-6"><p className="font-mono text-xs uppercase tracking-widest text-emerald-400">{selected.source} {selected.date ? `// ${selected.date}` : ''}</p><h3 className="text-2xl font-bold text-white">{selected.title}</h3><p className="text-sm leading-6 text-zinc-400">{selected.description || 'NASA archive record.'}</p>{selected.credit && <p className="font-mono text-xs text-zinc-600">CREDIT // {selected.credit}</p>}{selected.href && <a href={selected.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center border border-zinc-700 px-4 font-mono text-xs uppercase tracking-widest text-zinc-300 hover:border-emerald-500">OPEN SOURCE RECORD</a>}</div></div></div>}
  </section>
}
