'use client'

import { useState } from 'react'
import { ArrowUpRight, Play, Plus, Youtube } from 'lucide-react'
import { BounceLetters, Pop, SmileyFlower, Stagger, StaggerItem, StickerPop } from '@/components/brutal/ui'

type Playlist = { title: string; subject: string; description: string; url: string; school?: string; logo?: string }

const PLAYLISTS: Playlist[] = [
  { title: 'Philosophy', subject: 'Ideas and meaning', description: 'A clear way into big questions about life, truth, and how we should live.', url: 'https://www.youtube.com/playlist?list=PL6A08EB4EEFF3E91F', school: 'Yale', logo: '/images/yale-logo.png' },
  { title: 'The Philosophy of Death', subject: 'Philosophy', description: 'Yale lectures exploring death and the philosophical questions surrounding it.', url: 'https://youtube.com/playlist?list=PLC0E24014E69980C7&si=hPOpf-xxnWY-SJES', school: 'Yale', logo: '/images/yale-logo.png' },
  { title: 'The Human Brain', subject: 'Mind and behavior', description: 'Lectures about the brain, how it works, and why people think and act as they do.', url: 'https://www.youtube.com/playlist?list=PLUl4u3cNGP60IKRN_pFptIBxeiMc0MCJP', school: 'MIT', logo: '/images/mit-logo.png' },
  { title: 'Blockchain and Money', subject: 'Technology and finance', description: 'A practical introduction to digital money, blockchains, and the systems around them.', url: 'https://www.youtube.com/playlist?list=PLUl4u3cNGP63UUkfL0onkxF6MYgVa04Fn', school: 'MIT', logo: '/images/mit-logo.png' },
  { title: 'Algorithms and Computation', subject: 'Computer science', description: 'A structured look at algorithms, problem solving, and the ideas behind computation.', url: 'https://www.youtube.com/playlist?list=PLUl4u3cNGP63EdVPNLG3ToM6LaEUuStEY', school: 'MIT', logo: '/images/mit-logo.png' },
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
  const activePlaylist = PLAYLISTS.find((playlist) => playlist.url === active)

  const colors = ['nb-pink', 'nb-teal', 'nb-yellow', 'nb-blue']

  return (
    <section id="playlists" className="playlist-newspaper flex scroll-mt-24 flex-col gap-4 lg:gap-6">
      <Pop className="nb-card nb-pink nb-shadow relative grid gap-4 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-4">
          <p className="nb-pill min-h-0 self-start py-1.5">WATCH</p>
          <h2 className="nb-display text-4xl sm:text-6xl lg:text-7xl"><BounceLetters text="GOOD THINGS TO WATCH" delay={0.15} /></h2>
          <p className="nb-small max-w-2xl">A few lectures I really enjoyed.</p>
        </div>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <StickerPop className="hidden md:block" rotate={0} delay={0.5}><SmileyFlower className="nb-spin-slow size-20" petal="var(--nb-yellow)" /></StickerPop>
          <div className="nb-pill nb-paper"><Youtube className="size-4" aria-hidden="true" /> YouTube playlists</div>
        </div>
      </Pop>

      {PLAYLISTS.length === 0 ? (
        <Pop className="nb-card p-8 sm:p-12">
          <div className="mx-auto flex max-w-xl flex-col items-center text-center">
            <div className="nb-yellow mb-5 inline-flex size-14 items-center justify-center rounded-full border-[2.5px] border-[var(--nb-ink)]"><Plus className="size-6" aria-hidden="true" /></div>
            <h3 className="nb-display text-xl">Your playlist library is ready</h3>
            <p className="nb-small mt-3">No playlists were invented or substituted. Send the playlist links and their subjects, and they can be added here as verified embedded players.</p>
            <p className="nb-kicker mt-5 text-[10px] opacity-60">Playlist data is intentionally empty until your links are provided</p>
          </div>
        </Pop>
      ) : (
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">{PLAYLISTS.map((playlist, index) => { const id = playlistId(playlist.url); return <StaggerItem key={playlist.url} className="nb-lift-host h-full"><article className="nb-card nb-shadow nb-lift flex h-full flex-col"><div className="nb-line-b aspect-video bg-[var(--nb-ink)]">{id ? <iframe title={`${playlist.title} playlist`} src={`https://www.youtube-nocookie.com/embed/videoseries?list=${id}`} className="size-full" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : <div className="flex size-full items-center justify-center text-[var(--nb-paper)]">Playlist unavailable</div>}</div><div className={`nb-line-b flex items-center justify-between gap-3 px-4 py-2 sm:px-5 ${colors[index % colors.length]}`}><p className="nb-kicker">{playlist.subject}</p>{playlist.logo && <img src={playlist.logo} alt={`${playlist.school} logo`} className="size-10 rounded-full border-[2.5px] border-[var(--nb-ink)] bg-white object-contain p-1" />}</div><div className="flex flex-1 flex-col p-4 sm:p-5"><h3 className="nb-display text-2xl leading-[1.05]">{playlist.title}</h3><p className="nb-small mt-3 hidden flex-1 sm:block">{playlist.description}</p><button type="button" onClick={() => setActive(playlist.url)} className="nb-pill nb-yellow group/watch mt-5 self-start"><Play className="size-3 transition-transform group-hover/watch:scale-125" aria-hidden="true" /> Watch</button></div></article></StaggerItem> })}</Stagger>
      )}

      {activePlaylist && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-2 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`${activePlaylist.title} playlist`}><div className="nb-card w-full max-w-4xl shadow-[8px_8px_0_var(--nb-ink)]"><div className="nb-line-b nb-teal flex items-center justify-between gap-3 p-3 sm:px-5"><div><p className="nb-kicker">{activePlaylist.subject}</p><h3 className="nb-display mt-1 text-xl">{activePlaylist.title}</h3></div><button type="button" onClick={() => setActive(null)} className="nb-pill nb-yellow size-11 p-0 text-xl" aria-label="Close playlist player">×</button></div><div className="aspect-video bg-[var(--nb-ink)]"><iframe title={`${activePlaylist.title} playlist player`} src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId(activePlaylist.url)}`} className="size-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div><div className="nb-line-t p-3 sm:px-5"><a href={activePlaylist.url} target="_blank" rel="noopener noreferrer" className="nb-pill min-h-10">Open on YouTube <ArrowUpRight className="size-3" /></a></div></div></div>}
    </section>
  )
}
