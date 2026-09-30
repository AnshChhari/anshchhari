'use client'

import { useMemo, useState } from 'react'
import { ArrowUpRight, Play, Plus, Youtube } from 'lucide-react'

type Playlist = { title: string; subject: string; description: string; url: string; school?: string; logo?: string }

const PLAYLISTS: Playlist[] = [
  { title: 'Philosophy', subject: 'Ideas and meaning', description: 'A clear way into big questions about life, truth, and how we should live.', url: 'https://www.youtube.com/playlist?list=PL6A08EB4EEFF3E91F', school: 'Yale', logo: '/images/yale-logo.png' },
  { title: 'The Human Brain', subject: 'Mind and behavior', description: 'Lectures about the brain, how it works, and why people think and act as they do.', url: 'https://www.youtube.com/playlist?list=PLUl4u3cNGP60IKRN_pFptIBxeiMc0MCJP', school: 'MIT', logo: '/images/mit-logo.png' },
  { title: 'Blockchain and Money', subject: 'Technology and finance', description: 'A practical introduction to digital money, blockchains, and the systems around them.', url: 'https://www.youtube.com/playlist?list=PLUl4u3cNGP63UUkfL0onkxF6MYgVa04Fn', school: 'MIT', logo: '/images/mit-logo.png' },
]

function playlistId(url: string) {
  try {
    const value = new URL(url).searchParams.get('list')
    return value && /^[\w-]+$/.test(value) ? value : null
  } catch {
    return null
  }
}

export function PlaylistShowcase() {
  const [active, setActive] = useState<string | null>(null)
  const categories = useMemo(() => Array.from(new Set(PLAYLISTS.map((playlist) => playlist.subject))), [])
  const activePlaylist = PLAYLISTS.find((playlist) => playlist.url === active)

  return (
    <section id="playlists" className="scroll-mt-24 border-t border-white/10 bg-black px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-green-400">WATCH</p>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">GOOD THINGS TO WATCH</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">A few lectures I really enjoyed.</p>
          </div>
          <div className="inline-flex items-center gap-2 self-start border border-red-500/30 bg-red-500/5 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-red-300 md:self-auto"><Youtube className="size-4" aria-hidden="true" /> YouTube playlists</div>
        </div>

        {categories.length > 0 && <div className="mb-6 flex gap-2 overflow-x-auto pb-1">{categories.map((category) => <span key={category} className="shrink-0 border border-zinc-800 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500">{category}</span>)}</div>}

        {PLAYLISTS.length === 0 ? (
          <div className="border border-dashed border-zinc-800 bg-zinc-950/60 p-8 sm:p-12">
            <div className="mx-auto flex max-w-xl flex-col items-center text-center">
              <div className="mb-5 inline-flex size-14 items-center justify-center rounded-full border border-green-500/30 bg-green-500/10 text-green-400"><Plus className="size-6" aria-hidden="true" /></div>
              <h3 className="text-xl font-semibold text-white">Your playlist library is ready</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-500">No playlists were invented or substituted. Send the playlist links and their subjects, and they can be added here as verified embedded players.</p>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-widest text-zinc-700">Playlist data is intentionally empty until your links are provided</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{PLAYLISTS.map((playlist) => { const id = playlistId(playlist.url); return <article key={playlist.url} className="overflow-hidden rounded-sm border border-zinc-800 bg-zinc-950 shadow-2xl shadow-black/20 transition-colors hover:border-green-500/50"><div className="aspect-video bg-zinc-900">{id ? <iframe title={`${playlist.title} playlist`} src={`https://www.youtube-nocookie.com/embed/videoseries?list=${id}`} className="size-full" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : <div className="flex size-full items-center justify-center text-zinc-700">Playlist unavailable</div>}</div><div className="p-5"><div className="mb-4 flex items-center justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-widest text-green-400">{playlist.subject}</p><h3 className="mt-2 text-xl font-semibold text-white">{playlist.title}</h3></div>{playlist.logo && <img src={playlist.logo} alt={`${playlist.school} logo`} className="size-12 rounded-full object-contain bg-white p-1" />}</div><p className="text-sm leading-6 text-zinc-500">{playlist.description}</p><button type="button" onClick={() => setActive(playlist.url)} className="mt-5 inline-flex min-h-11 items-center gap-2 border border-zinc-700 px-4 font-mono text-[10px] uppercase tracking-widest text-zinc-300 transition-colors hover:border-green-500 hover:text-green-400"><Play className="size-3" aria-hidden="true" /> Watch</button></div></article> })}</div>
        )}
      </div>
      {activePlaylist && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-2 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`${activePlaylist.title} playlist`}><div className="w-full max-w-4xl border border-zinc-800 bg-zinc-950 p-3 sm:p-5"><div className="mb-3 flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-widest text-green-400">{activePlaylist.subject}</p><h3 className="mt-1 font-semibold text-white">{activePlaylist.title}</h3></div><button type="button" onClick={() => setActive(null)} className="inline-flex size-11 items-center justify-center border border-zinc-700 text-zinc-300 hover:border-green-500" aria-label="Close playlist player">×</button></div><div className="aspect-video"><iframe title={`${activePlaylist.title} playlist player`} src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId(activePlaylist.url)}`} className="size-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div><a href={activePlaylist.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500 hover:text-green-400">Open on YouTube <ArrowUpRight className="size-3" /></a></div></div>}
    </section>
  )
}
