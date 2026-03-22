"use client"

import { useState } from "react"

export function TerminalContact() {
  const [hovering, setHovering] = useState(false)

  const handleConnect = () => {
    window.location.href = "mailto:ansh@example.com?subject=Let's Connect"
  }

  return (
    <section className="px-6 py-20">
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <div className="mb-8">
          <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-2">
            Terminal
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Connect
          </h2>
        </div>

        {/* Terminal window */}
        <div className="glass-card rounded-xl overflow-hidden">
          {/* Terminal header */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-black/30">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="ml-4 text-sm font-mono text-muted-foreground">
              ansh@portfolio:~
            </span>
          </div>

          {/* Terminal content */}
          <div className="p-6 font-mono text-sm">
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <span className="text-[oklch(0.7_0.2_145)]">$</span>
                <span className="text-foreground">whoami</span>
              </div>
              <div className="text-muted-foreground pl-4">
                Ansh Chhari - Space & Quant Engineer
              </div>

              <div className="flex items-start gap-2 mt-4">
                <span className="text-[oklch(0.7_0.2_145)]">$</span>
                <span className="text-foreground">cat interests.txt</span>
              </div>
              <div className="text-muted-foreground pl-4 space-y-1">
                <div>• Orbital mechanics & satellite systems</div>
                <div>• Algorithmic trading & market analysis</div>
                <div>• Linux systems & network infrastructure</div>
                <div>• Rust, Python, and systems programming</div>
              </div>

              <div className="flex items-start gap-2 mt-4">
                <span className="text-[oklch(0.7_0.2_145)]">$</span>
                <span className="text-foreground">./connect.sh</span>
              </div>
              <div className="text-muted-foreground pl-4">
                Initializing secure connection...
              </div>

              {/* Connect button */}
              <div className="mt-6 pt-4 border-t border-border">
                <button
                  onClick={handleConnect}
                  onMouseEnter={() => setHovering(true)}
                  onMouseLeave={() => setHovering(false)}
                  className="group inline-flex items-center gap-3 px-6 py-3 rounded-lg border border-border bg-secondary/50 hover:bg-primary/20 hover:border-primary/50 transition-all duration-300"
                >
                  <span className="text-[oklch(0.7_0.2_145)]">{">"}</span>
                  <span className="text-foreground font-medium">
                    {hovering ? "Opening mail client..." : "Execute Connect"}
                  </span>
                  <span className="w-2 h-4 bg-foreground terminal-cursor" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Social links */}
        <div className="mt-8 flex flex-wrap justify-center gap-6">
          {[
            { name: "GitHub", href: "https://github.com" },
            { name: "LinkedIn", href: "https://linkedin.com" },
            { name: "Twitter", href: "https://twitter.com" },
          ].map((link) => (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-mono text-muted-foreground hover:text-foreground transition-colors"
            >
              [{link.name}]
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
