"use client"

import { useEffect, useRef, useState } from "react"
import { NozzleWireframe } from "./nozzle-wireframe"
import { NeuralPulse } from "./neural-pulse"

interface CardProps {
  children: React.ReactNode
  className?: string
}

function GlassCard({ children, className = "" }: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect()
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }

    card.addEventListener("mousemove", handleMouseMove)
    return () => card.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={`relative overflow-hidden rounded-lg bg-black/40 backdrop-blur-xl kinetic-border transition-all duration-300 ${className}`}
      style={{
        background: isHovering
          ? `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(79, 70, 229, 0.05), transparent 40%)`
          : undefined,
      }}
    >
      {children}
    </div>
  )
}

export function ProjectMatrix() {
  return (
    <section className="px-6 py-24 sm:py-32">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="mb-16">
          <h2 className="font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase mb-4">
            Project Matrix
          </h2>
          <div className="h-px w-16 bg-white/20" />
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Propulsion - Primary Card */}
          <GlassCard className="md:col-span-2 lg:col-span-2 p-8 min-h-[400px] flex flex-col">
            <div className="flex-1 flex flex-col lg:flex-row gap-8">
              {/* Content */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <span className="inline-block px-3 py-1 text-xs font-mono tracking-wider bg-white/5 text-muted-foreground mb-6 uppercase">
                    Propulsion
                  </span>
                  <h3 className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-6" style={{ letterSpacing: "0.1em" }}>
                    THE METHALOX FRONTIER
                  </h3>
                  <p className="text-muted-foreground leading-relaxed max-w-lg">
                    Analyzing the Raptor 3 Full-Flow Staged Combustion (FFSC) cycle. 
                    Deleting complexity via gasification to achieve a 330-bar chamber pressure—the ultimate engineering subtraction.
                  </p>
                </div>
                
                {/* Stats */}
                <div className="flex gap-8 mt-8 pt-6 border-t border-white/5">
                  <div>
                    <div className="font-mono text-2xl font-bold text-foreground">330</div>
                    <div className="text-xs text-muted-foreground font-mono">BAR PRESSURE</div>
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-bold text-foreground">FFSC</div>
                    <div className="text-xs text-muted-foreground font-mono">CYCLE TYPE</div>
                  </div>
                </div>
              </div>
              
              {/* Visual */}
              <div className="flex-1 min-h-[250px]">
                <NozzleWireframe />
              </div>
            </div>
          </GlassCard>

          {/* Intelligence - Secondary Card */}
          <GlassCard className="p-8 min-h-[400px] flex flex-col">
            <div className="flex-1 flex flex-col">
              <span className="inline-block px-3 py-1 text-xs font-mono tracking-wider bg-white/5 text-muted-foreground mb-6 uppercase w-fit">
                Intelligence
              </span>
              <h3 className="font-mono text-xl font-bold tracking-tight text-foreground mb-4" style={{ letterSpacing: "0.1em" }}>
                AGENTIC ARCHITECTURE
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-8">
                The pivot from LLMs to Autonomous Reasoning Agents (Claude/GPT-o1). 
                Developing the synergy between AI World Models and local Ubuntu kernels.
              </p>
              
              {/* Visual */}
              <div className="flex-1 flex items-center justify-center">
                <NeuralPulse />
              </div>
            </div>
          </GlassCard>

          {/* Infrastructure - Small Card */}
          <GlassCard className="lg:col-span-3 p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <span className="inline-block px-3 py-1 text-xs font-mono tracking-wider bg-white/5 text-muted-foreground mb-4 uppercase">
                  Infrastructure
                </span>
                <h3 className="font-mono text-xl font-bold tracking-tight text-foreground mb-3" style={{ letterSpacing: "0.1em" }}>
                  CORE SYSTEMS
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                  Optimized Linux environments and deterministic networking. 
                  Terminal-first architecture on Ubuntu 24.04.
                </p>
              </div>
              
              {/* Terminal preview */}
              <div className="flex-shrink-0 font-mono text-sm bg-black/60 p-4 rounded border border-white/5">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <span className="text-green-500">$</span>
                  <span>uname -r</span>
                </div>
                <div className="text-foreground/70">6.x.x-ubuntu</div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
