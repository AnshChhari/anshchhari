import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { ResearchSection } from '@/components/research-section'
import { TickerFooter } from '@/components/ticker-footer'
import { Frame } from '@/components/brutal/ui'

export default function ResearchPage() {
  return <Frame><Navbar /><BackHome /><ResearchSection /><TickerFooter /></Frame>
}
