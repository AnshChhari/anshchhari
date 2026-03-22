"use client"

import { useEffect, useState } from "react"
import { WireframePlanet } from "./wireframe-planet"
import { CandlestickChart } from "./candlestick-chart"
import { TerminalVisual } from "./terminal-visual"

interface ProjectCardProps {
  title: string
  description: string
  tags: string[]
  children: React.ReactNode
  className?: string
  delay?: number
}

function ProjectCard({ title, description, tags, children, className = "", delay = 0 }: ProjectCardProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay)
    return () => clearTimeout(timer)
  }, [delay])

  return (
    <div
      className={`glass-card rounded-xl p-6 transition-all duration-500 hover:scale-[1.02] ${className} ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
    >
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center mb-6">
          {children}
        </div>
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{description}</p>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 text-xs font-mono rounded bg-secondary/50 text-muted-foreground border border-border"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProjectMatrix() {
  return (
    <section className="px-6 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="mb-12">
          <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-2">
            Project Matrix
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Systems & Research
          </h2>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Orbital Mechanics - Large card */}
          <ProjectCard
            title="Orbital Mechanics"
            description="Satellite tracking systems and rocket propulsion research. Real-time trajectory analysis and orbital decay predictions."
            tags={["Python", "NumPy", "Astrodynamics"]}
            className="md:col-span-2 lg:col-span-1 lg:row-span-2 min-h-[400px]"
            delay={100}
          >
            <div className="w-full h-48 lg:h-64 flex items-center justify-center">
              <WireframePlanet />
            </div>
          </ProjectCard>

          {/* Quant Labs */}
          <ProjectCard
            title="Quant Labs"
            description="Algorithmic trading models and market volatility analysis using statistical arbitrage."
            tags={["Python", "Pandas", "TA-Lib"]}
            className="min-h-[280px]"
            delay={200}
          >
            <div className="w-full h-40 flex items-center justify-center">
              <CandlestickChart />
            </div>
          </ProjectCard>

          {/* Core Systems */}
          <ProjectCard
            title="Core Systems"
            description="Ubuntu Linux environments, networking bridges, and custom TUI tools for system administration."
            tags={["Linux", "Bash", "Networking"]}
            className="min-h-[280px]"
            delay={300}
          >
            <div className="w-full h-40 flex items-center justify-center">
              <TerminalVisual />
            </div>
          </ProjectCard>

          {/* Additional cards */}
          <ProjectCard
            title="Signal Processing"
            description="RF signal analysis for satellite communication systems and ground station telemetry."
            tags={["SDR", "GNURadio", "FFT"]}
            className="min-h-[280px]"
            delay={400}
          >
            <div className="w-full h-40 flex items-center justify-center">
              <SignalWave />
            </div>
          </ProjectCard>

          <ProjectCard
            title="Data Pipelines"
            description="High-frequency data ingestion and real-time analytics for market microstructure research."
            tags={["Kafka", "TimescaleDB", "Rust"]}
            className="min-h-[280px]"
            delay={500}
          >
            <div className="w-full h-40 flex items-center justify-center">
              <DataFlow />
            </div>
          </ProjectCard>
        </div>
      </div>
    </section>
  )
}

// Signal wave visual
function SignalWave() {
  return (
    <svg className="w-full h-full max-w-[200px]" viewBox="0 0 200 100">
      <defs>
        <linearGradient id="signalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(99, 102, 241, 0.2)" />
          <stop offset="50%" stopColor="rgba(99, 102, 241, 0.8)" />
          <stop offset="100%" stopColor="rgba(99, 102, 241, 0.2)" />
        </linearGradient>
      </defs>
      <path
        d="M 0 50 Q 25 20, 50 50 T 100 50 T 150 50 T 200 50"
        stroke="url(#signalGradient)"
        strokeWidth="2"
        fill="none"
        className="animate-pulse"
      />
      <path
        d="M 0 50 Q 25 80, 50 50 T 100 50 T 150 50 T 200 50"
        stroke="rgba(147, 51, 234, 0.5)"
        strokeWidth="1.5"
        fill="none"
        className="animate-pulse"
        style={{ animationDelay: "0.5s" }}
      />
    </svg>
  )
}

// Data flow visual
function DataFlow() {
  return (
    <svg className="w-full h-full max-w-[200px]" viewBox="0 0 200 100">
      {/* Nodes */}
      {[20, 60, 100, 140, 180].map((x, i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={50 + Math.sin(i * 0.8) * 20}
            r="8"
            fill="rgba(99, 102, 241, 0.3)"
            stroke="rgba(99, 102, 241, 0.8)"
            strokeWidth="1"
          />
          <circle
            cx={x}
            cy={50 + Math.sin(i * 0.8) * 20}
            r="3"
            fill="rgba(99, 102, 241, 1)"
            className="animate-pulse"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        </g>
      ))}
      {/* Connections */}
      {[0, 1, 2, 3].map((i) => (
        <line
          key={i}
          x1={20 + i * 40}
          y1={50 + Math.sin(i * 0.8) * 20}
          x2={60 + i * 40}
          y2={50 + Math.sin((i + 1) * 0.8) * 20}
          stroke="rgba(99, 102, 241, 0.4)"
          strokeWidth="1"
          strokeDasharray="4 2"
        />
      ))}
    </svg>
  )
}
