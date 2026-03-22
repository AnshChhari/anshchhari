"use client"

import { useEffect, useState } from "react"

export function Header() {
  const [time, setTime] = useState<string>("")

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const istTime = now.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
      setTime(istTime)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-3 sm:py-4 bg-background/80 backdrop-blur-sm border-b border-border md:left-16 lg:left-20">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {/* A.C Branding */}
        <div className="font-mono text-lg sm:text-xl font-bold tracking-[0.2em] text-foreground">
          A.C
        </div>

        {/* Live System Status */}
        <div className="flex items-center gap-3 sm:gap-6">
          {/* Status indicator */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-status animate-status-pulse" />
            </div>
            <span className="font-mono text-xs sm:text-sm text-muted-foreground tracking-wide">
              {time} <span className="hidden sm:inline">IST</span>
            </span>
          </div>

          {/* Connect button */}
          <a
            href="https://www.instagram.com/anshchhari1/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 sm:px-4 py-1.5 sm:py-2 font-mono text-xs sm:text-sm font-medium tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 transition-colors rounded"
          >
            Connect
          </a>
        </div>
      </div>
    </header>
  )
}
