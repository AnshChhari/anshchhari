"use client"

import { useEffect, useState } from "react"

export function TerminalVisual() {
  const [lines, setLines] = useState<string[]>([])
  const commands = [
    "$ neofetch",
    "OS: Ubuntu 24.04 LTS",
    "Kernel: 6.8.0-generic",
    "Shell: zsh 5.9",
    "$ ping satellite.local",
    "64 bytes: time=12.4ms",
    "$ systemctl status orbit",
    "● orbit.service - active",
  ]

  useEffect(() => {
    let index = 0
    const interval = setInterval(() => {
      if (index < commands.length) {
        setLines((prev) => [...prev.slice(-4), commands[index]])
        index++
      } else {
        index = 0
        setLines([])
      }
    }, 800)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full max-w-[240px] bg-black/50 rounded-lg border border-border p-3 font-mono text-xs">
      <div className="flex items-center gap-1.5 mb-2">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
      </div>
      <div className="space-y-1 min-h-[80px]">
        {lines.filter(Boolean).map((line, i) => (
          <div
            key={`${i}-${line}`}
            className={line.startsWith("$") ? "text-[oklch(0.7_0.2_145)]" : "text-muted-foreground"}
          >
            {line}
          </div>
        ))}
        <div className="flex items-center">
          <span className="text-[oklch(0.7_0.2_145)]">$ </span>
          <span className="w-2 h-4 bg-foreground terminal-cursor ml-0.5" />
        </div>
      </div>
    </div>
  )
}
