'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { ThemeToggle } from '@/components/theme-toggle'

const navItems = [
  { label: 'Research', href: '/research' },
  { label: 'Launchpad', href: '/launchpad' },
  { label: 'Playlists', href: '/playlists' },
  { label: 'Network', href: '/network' },
  { label: 'Brain', href: '/brain' },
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

  function closeMenu() {
    setMenuOpen(false)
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
    <motion.header initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} className="nb-card sticky top-2 z-50 overflow-visible sm:top-3">
      <div className="flex min-h-14 items-center gap-3 px-3 sm:px-5 lg:min-h-16">
        <Link href="/" aria-label="Ansh Chhari — home" className="nb-focus flex items-center gap-2">
          <span className="nb-display grid size-9 place-items-center border-2 border-[var(--nb-ink)] bg-[var(--nb-ink)] text-lg text-[var(--nb-paper)]">AC</span>
          <span className="flex flex-col leading-none">
            <span className="nb-display text-lg tracking-tight sm:text-xl">Ansh Chhari</span>
            <span className="nb-kicker mt-1 text-[9px] tracking-[.14em]">Science · Field notes</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden flex-1 items-center justify-center gap-5 md:flex lg:gap-8 xl:gap-10">
          {navItems.map((item) => <a key={item.href} href={item.href} onClick={closeMenu} className="nb-navlink">{item.label}</a>)}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0 sm:gap-3">
          <div className="hidden items-center gap-2 sm:flex md:hidden xl:flex" aria-label={`Current time ${time} IST`}>
            <span className="size-2.5 animate-pulse rounded-full border-2 border-[var(--nb-ink)] bg-[var(--nb-teal)]" aria-hidden="true" />
            <span className="nb-kicker tabular-nums">{time} IST</span>
          </div>
          <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" className="nb-pill hidden min-h-10 py-1.5 sm:inline-flex">Connect <ArrowUpRight className="size-4" aria-hidden="true" /></a>
          <ThemeToggle />
          <button type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)} className="nb-focus inline-flex size-11 items-center justify-center rounded-sm border-2 border-[var(--nb-ink)] bg-[var(--nb-paper)] transition-colors hover:bg-[var(--nb-yellow)] md:hidden">
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav id="mobile-navigation" aria-label="Mobile navigation" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="nb-line-t overflow-hidden md:hidden">
            <div className="flex flex-col gap-2 p-3">
              {navItems.map((item, index) => <a key={item.href} href={item.href} onClick={closeMenu} className={`nb-pill justify-between ${['nb-pink', 'nb-teal', 'nb-yellow', 'nb-blue', 'nb-paper'][index]}`}>{item.label}<ArrowUpRight className="size-4" aria-hidden="true" /></a>)}
              <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="nb-pill nb-orange justify-between">Instagram<ArrowUpRight className="size-4" aria-hidden="true" /></a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
