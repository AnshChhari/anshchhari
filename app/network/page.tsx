import type { Metadata } from 'next'
import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { TickerFooter } from '@/components/ticker-footer'
import { Frame } from '@/components/brutal/ui'
import { MeshAnalyzer } from '@/components/network/mesh-analyzer'

export const metadata: Metadata = {
  title: 'Mesh Network Analyzer | Ansh Chhari',
  description: 'Live Starlink orbits, laser inter-satellite mesh, lowest-latency routing and direct-to-cell Doppler, computed in the browser.',
}

export default function NetworkPage() {
  return <Frame><Navbar /><BackHome /><MeshAnalyzer /><TickerFooter /></Frame>
}
