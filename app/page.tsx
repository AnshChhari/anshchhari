import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { BeyondMedicine } from "@/components/beyond-medicine"
import { CinemaSection } from "@/components/cinema-section"
import { TickerFooter } from "@/components/ticker-footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-black overflow-x-hidden">
      {/* Film grain overlay */}
      <div className="film-grain" />

      {/* Navigation */}
      <Header />

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <Hero />
        
        {/* Beyond Medicine Section */}
        <div className="border-t border-white/5">
          <BeyondMedicine />
        </div>

        {/* Cinema Section */}
        <div className="border-t border-white/5">
          <CinemaSection />
        </div>
      </div>

      {/* Footer */}
      <TickerFooter />
    </main>
  )
}
