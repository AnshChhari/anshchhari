import type { Metadata } from 'next'
import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { TickerFooter } from '@/components/ticker-footer'
import { Frame } from '@/components/brutal/ui'
import { EegDashboard } from '@/components/brain/eeg-dashboard'

export const metadata: Metadata = {
  title: 'Brain Signal Lab | Ansh Chhari',
  description: 'Real EEG from the PhysioNet motor movement/imagery dataset, analysed live: brainwave bands, the eyes-closed alpha effect and a mini left/right BCI decoder.',
}

export default function BrainPage() {
  return <Frame><Navbar /><BackHome /><EegDashboard /><TickerFooter /></Frame>
}
