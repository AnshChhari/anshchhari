import { Navbar } from '@/components/navbar'
import { Hero } from '@/components/hero'
import { ConsoleTicker } from '@/components/console/console-ticker'
import { OperatorScan } from '@/components/console/operator-scan'
import { InstrumentDeck } from '@/components/console/instrument-deck'
import { TickerFooter } from '@/components/ticker-footer'
import { Frame } from '@/components/brutal/ui'

export default function Home() {
  return (
    <Frame>
      {/* Navigation */}
      <Navbar />

      {/* Command deck hero with live neural map */}
      <Hero />

      {/* Signal ticker */}
      <ConsoleTicker />

      {/* Operator scan: glyph feed + blueprint plate */}
      <OperatorScan />

      {/* Real instruments: live Starlink globe + real EEG recording */}
      <InstrumentDeck />

      {/* Footer */}
      <TickerFooter />
    </Frame>
  )
}
