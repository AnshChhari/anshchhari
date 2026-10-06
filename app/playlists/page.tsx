import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { PlaylistShowcase } from '@/components/playlist-showcase'
import { TickerFooter } from '@/components/ticker-footer'
import { Frame } from '@/components/brutal/ui'

export default function PlaylistsPage() {
  return <Frame><Navbar /><BackHome /><PlaylistShowcase /><TickerFooter /></Frame>
}
