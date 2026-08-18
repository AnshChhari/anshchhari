import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { ResearchSection } from "@/components/research-section"
import { LaunchpadSection } from "@/components/launchpad-section"
import { DeepSkySection } from "@/components/deep-sky-section"
import { OrbitalGlobeSection } from "@/components/orbital-globe-section"
import { TickerFooter } from "@/components/ticker-footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-black overflow-x-hidden">
      {/* Film grain overlay */}
      <div className="film-grain" />

      {/* Navigation */}
      <Navbar />

      {/* Content */}
      <div className="relative z-10 pt-0">
        {/* Hero Section */}
        <Hero />

        {/* Research Section */}
        <section className="border-t border-white/10">
          <ResearchSection />
        </section>
        <LaunchpadSection />
        <DeepSkySection />
        <OrbitalGlobeSection />
      </div>

      {/* Footer */}
      <TickerFooter />
    </main>
  )
}
