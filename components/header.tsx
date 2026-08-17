'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function Header() {
  const [time, setTime] = useState<string>('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const istTime = now.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
      setTime(istTime)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="fixed top-0 left-0 right-0 z-50 px-8 py-6 border-b border-white/10 bg-black/80 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between">
        {/* Branding */}
        <div className="font-mono text-xl font-bold tracking-[0.15em] text-white">
          A.C
        </div>

        {/* Right side - Launchpad, Time and Connect */}
        <div className="flex items-center gap-4 md:gap-8">
          <a href="#launchpad" className="hidden font-mono text-xs font-semibold uppercase tracking-widest text-zinc-400 transition-colors hover:text-emerald-400 sm:block">Launchpad</a>
          <a href="#starlink" className="hidden font-mono text-xs font-semibold uppercase tracking-widest text-zinc-400 transition-colors hover:text-emerald-400 lg:block">Starlink</a>
          {/* Live time indicator */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500/70 animate-pulse" />
            <span className="font-mono text-xs text-white/60 tracking-wider">
              {time} IST
            </span>
          </div>

          {/* Connect button */}
          <motion.a
            href="https://www.instagram.com/anshchhari1/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 md:px-5 py-2 font-mono text-xs font-semibold tracking-widest text-white border border-green-500/50 bg-green-500/10 rounded hover:bg-green-500/20 hover:border-green-400 transition-all duration-300 uppercase"
          >
            Connect
          </motion.a>
        </div>
      </div>
    </motion.header>
  )
}
