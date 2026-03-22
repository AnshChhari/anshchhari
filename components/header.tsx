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
    <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* A.C Branding */}
        <div className="font-mono text-2xl font-bold tracking-[0.3em] text-foreground">
          A.C
        </div>

        {/* Live System Status */}
        <div className="flex items-center gap-6">
          {/* Status indicator */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="relative">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-green-pulse" />
            </div>
            <span className="font-mono text-sm text-muted-foreground tracking-wider">
              {time} IST
            </span>
          </div>

          {/* Connect button */}
          <a
            href="https://www.instagram.com/anshchhari1/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2 font-mono text-sm font-medium tracking-wider bg-white text-black hover:bg-white/90 transition-all duration-300 uppercase"
          >
            Connect
          </a>
        </div>
      </div>
    </header>
  )
}
