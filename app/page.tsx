import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { BeyondMedicine } from "@/components/beyond-medicine"
import { CinemaSection } from "@/components/cinema-section"
import { ResearchSection } from "@/components/research-section"
import { TickerFooter } from "@/components/ticker-footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-black overflow-x-hidden">
      {/* Film grain overlay */}
      <div className="film-grain" />

      {/* Navigation */}
      <Header />

      {/* Content */}
      <div className="relative z-10 pt-0">
        {/* Hero Section */}
        <Hero />
        
        {/* Explorations Section */}
        <section className="border-t border-white/10">
          <BeyondMedicine />
        </section>

        {/* Cinematic Archive Section */}
        <section className="border-t border-white/10">
          <CinemaSection />
        </section>

        {/* Research Section */}
        <section className="border-t border-white/10">
          <ResearchSection />
        </section>
      </div>

      {/* Footer */}
      <TickerFooter />
    </main>
  )
}
