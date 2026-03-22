"use client"

import { useEffect, useState } from "react"

export function Hero() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20">
      {/* Gradient orbs in background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[oklch(0.4_0.15_280)] opacity-10 blur-[100px]" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-[oklch(0.55_0.25_300)] opacity-10 blur-[80px]" />
      </div>

      <div
        className={`text-center z-10 transition-all duration-1000 ${
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        {/* Status badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full border border-border bg-card/50 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-[oklch(0.7_0.2_145)] animate-pulse" />
          <span className="text-sm font-mono text-muted-foreground">
            Available for projects
          </span>
        </div>

        {/* Main heading */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6">
          <span className="block bg-gradient-to-r from-white via-white to-muted-foreground bg-clip-text text-transparent">
            Ansh Chhari
          </span>
        </h1>

        {/* Subtext */}
        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-muted-foreground font-mono leading-relaxed mb-12">
          Building at the intersection of{" "}
          <span className="text-[oklch(0.65_0.2_265)]">Space Technology</span> &{" "}
          <span className="text-[oklch(0.7_0.2_145)]">Quantitative Finance</span>.
        </p>

        {/* Scroll indicator */}
        <div className="flex flex-col items-center gap-2 text-muted-foreground/50">
          <span className="text-xs font-mono uppercase tracking-widest">
            Scroll to explore
          </span>
          <svg
            className="w-6 h-6 animate-bounce"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>
      </div>

      {/* Decorative grid lines */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>
    </section>
  )
}
