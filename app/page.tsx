import { Starfield } from "@/components/starfield"
import { Hero } from "@/components/hero"
import { ProjectMatrix } from "@/components/project-matrix"
import { TechStack } from "@/components/tech-stack"
import { TerminalContact } from "@/components/terminal-contact"

export default function Home() {
  return (
    <main className="min-h-screen bg-background overflow-x-hidden">
      {/* Animated starfield background */}
      <Starfield />
      
      {/* Mesh gradient overlay */}
      <div className="fixed inset-0 pointer-events-none -z-5">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[oklch(0.15_0.05_280)] to-transparent opacity-30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.2_0.1_280)_0%,transparent_70%)] opacity-20" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <Hero />
        
        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        
        {/* Project Matrix - Bento Grid */}
        <ProjectMatrix />
        
        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        
        {/* Tech Stack Marquee */}
        <TechStack />
        
        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        
        {/* Terminal Contact */}
        <TerminalContact />
        
        {/* Footer */}
        <footer className="px-6 py-8 border-t border-border">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm font-mono text-muted-foreground">
              © 2026 Ansh Chhari. All systems operational.
            </p>
            <div className="flex items-center gap-2 text-sm font-mono text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-[oklch(0.7_0.2_145)] animate-pulse" />
              <span>Status: Online</span>
            </div>
          </div>
        </footer>
      </div>
    </main>
  )
}
