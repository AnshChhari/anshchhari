"use client"

import { Instagram, Mail, ChevronDown } from "lucide-react"

export function HeroSection() {
  const scrollToNext = () => {
    const aboutSection = document.getElementById("about")
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <section className="min-h-screen flex flex-col justify-center px-5 sm:px-6 lg:px-8 py-16 relative">
      <div className="max-w-2xl mx-auto w-full">
        {/* Greeting */}
        <div className="mb-3 sm:mb-4">
          <span className="text-sm sm:text-base text-muted-foreground font-sans">
            Hey, I'm
          </span>
        </div>

        {/* Name - Clean and prominent */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-sans font-bold tracking-tight text-foreground mb-5 sm:mb-6 text-balance">
          Ansh Chhari
        </h1>

        {/* Tagline - Friendly and clear */}
        <p className="text-lg sm:text-xl text-muted-foreground font-sans leading-relaxed max-w-lg mb-8 sm:mb-10 text-pretty">
          Curious about how things work. I spend my time exploring rockets, AI, and the future of connectivity.
        </p>

        {/* Social Links - Clean and accessible */}
        <div className="flex flex-wrap gap-3 sm:gap-4 mb-12 sm:mb-16">
          <a
            href="https://www.instagram.com/anshchhari1/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-sans bg-secondary text-foreground hover:bg-secondary/80 rounded-lg transition-colors"
          >
            <Instagram className="w-4 h-4" />
            <span>Instagram</span>
          </a>
          <a
            href="mailto:anshchhari@gmail.com"
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-sans bg-card border border-border text-foreground hover:border-primary/50 rounded-lg transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Get in touch</span>
          </a>
        </div>

        {/* Interests Preview */}
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1.5 text-xs font-sans bg-card border border-border rounded-full text-muted-foreground">
            Aerospace Engineering
          </span>
          <span className="px-3 py-1.5 text-xs font-sans bg-card border border-border rounded-full text-muted-foreground">
            Artificial Intelligence
          </span>
          <span className="px-3 py-1.5 text-xs font-sans bg-card border border-border rounded-full text-muted-foreground">
            Space Technology
          </span>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={scrollToNext}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Scroll to next section"
      >
        <span className="text-xs font-sans">Scroll to explore</span>
        <ChevronDown className="w-5 h-5 animate-bounce" />
      </button>
    </section>
  )
}
