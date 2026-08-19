'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

const navItems = [
  { label: 'Research', href: '#research' },
  { label: 'Launchpad', href: '#launchpad' },
  { label: 'Cosmos Explorer', href: '#cosmos-explorer' },
  { label: 'Orbital 3D', href: '#orbital-globe' },
]

export function Navbar() {
  const [time, setTime] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const updateTime = () => {
      setTime(new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).format(new Date()))
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  function navigateTo(href: string) {
    setMenuOpen(false)
    const target = document.querySelector(href)
    if (target) {
      window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    }
  }

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <motion.header initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/85 px-4 py-4 backdrop-blur-md sm:px-6 md:px-8 md:py-6">
      <div className="flex items-center justify-between">
        <a href="#" aria-label="Return to homepage" suppressHydrationWarning className="font-mono text-sm font-bold tracking-[0.12em] text-white transition-colors hover:text-green-400 sm:text-base">A.C</a>

        <nav aria-label="Primary navigation" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
          {navItems.map((item) => <a key={item.href} href={item.href} onClick={(event) => { event.preventDefault(); navigateTo(item.href) }} className="font-mono text-xs font-semibold uppercase tracking-widest text-zinc-400 transition-colors hover:text-green-400">{item.label}</a>)}
        </nav>

        <div className="flex items-center gap-3 md:gap-8">
          <div className="hidden items-center gap-2 sm:flex" aria-label={`Current time ${time} IST`}>
            <span className="size-2 rounded-full bg-emerald-500/70 animate-pulse" aria-hidden="true" />
            <span className="font-mono text-xs tracking-wider text-white/60">{time} IST</span>
          </div>
          <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" className="hidden rounded border border-green-500/50 bg-green-500/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-widest text-white transition-all hover:border-green-400 hover:bg-green-500/20 sm:block">Connect</a>
          <button type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)} className="inline-flex size-11 items-center justify-center rounded border border-white/15 text-white transition-colors hover:border-green-500 hover:text-green-400 md:hidden">
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 top-[73px] -z-10 bg-black/70 md:hidden" />
            <motion.nav id="mobile-navigation" aria-label="Mobile navigation" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden border-t border-white/10 md:hidden">
              <div className="flex flex-col gap-2 py-4">
                {navItems.map((item) => <a key={item.href} href={item.href} onClick={(event) => { event.preventDefault(); navigateTo(item.href) }} className="flex min-h-11 items-center border border-transparent px-3 font-mono text-sm uppercase tracking-widest text-zinc-300 transition-colors hover:border-green-500/40 hover:text-green-400">{item.label}</a>)}
                <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center border border-green-500/50 bg-green-500/10 px-3 font-mono text-sm uppercase tracking-widest text-green-300">Instagram</a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
