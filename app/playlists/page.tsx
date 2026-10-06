import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { PlaylistShowcase } from '@/components/playlist-showcase'
import { TickerFooter } from '@/components/ticker-footer'

export default function PlaylistsPage() {
  return <main className="neo-shell min-h-screen overflow-x-hidden"><Navbar /><div className="relative z-10 px-4 pb-10 pt-28 sm:px-6"><div className="mx-auto max-w-7xl"><BackHome /></div></div><PlaylistShowcase /><TickerFooter /></main>
}
