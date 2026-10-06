import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { TopicHub } from "@/components/topic-hub"
import { TickerFooter } from "@/components/ticker-footer"
import { Frame } from "@/components/brutal/ui"

export default function Home() {
  return (
    <Frame>
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <Hero />

      <TopicHub />

      {/* Footer */}
      <TickerFooter />
    </Frame>
  )
}
