import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { TopicHub } from "@/components/topic-hub"
import { TickerFooter } from "@/components/ticker-footer"

export default function Home() {
  return (
    <main className="neo-shell min-h-screen overflow-x-hidden">
      {/* Film grain overlay */}
      <div className="film-grain" />

      {/* Navigation */}
      <Navbar />

      {/* Content */}
      <div className="relative z-10 pt-0">
        {/* Hero Section */}
        <Hero />

        <TopicHub />
      </div>

      {/* Footer */}
      <TickerFooter />
    </main>
  )
}
