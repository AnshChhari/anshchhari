import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { LaunchpadSection } from '@/components/launchpad-section'
import { TickerFooter } from '@/components/ticker-footer'

export default function LaunchpadPage() {
  return <main className="neo-shell min-h-screen overflow-x-hidden"><Navbar /><div className="relative z-10 px-4 pb-10 pt-28 sm:px-6"><div className="mx-auto max-w-6xl"><BackHome /></div></div><LaunchpadSection /><TickerFooter /></main>
}
