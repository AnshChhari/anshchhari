import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { ProjectMatrix } from "@/components/project-matrix"
import { TickerFooter } from "@/components/ticker-footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-black overflow-x-hidden">
      {/* Film grain overlay */}
      <div className="film-grain" />

      {/* Header */}
      <Header />

      {/* Content */}
      <div className="relative z-10 pb-16">
        {/* Hero Section */}
        <Hero />
        
        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        {/* Project Matrix - Bento Grid */}
        <ProjectMatrix />
      </div>

      {/* Ticker Footer */}
      <TickerFooter />
    </main>
  )
}
