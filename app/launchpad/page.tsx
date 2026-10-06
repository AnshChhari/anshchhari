import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { LaunchpadSection } from '@/components/launchpad-section'
import { TickerFooter } from '@/components/ticker-footer'
import { Frame } from '@/components/brutal/ui'

export default function LaunchpadPage() {
  return <Frame><Navbar /><BackHome /><LaunchpadSection /><TickerFooter /></Frame>
}
