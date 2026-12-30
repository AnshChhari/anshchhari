'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from '@/components/theme-toggle'
import { GlitchText } from '@/components/glitch-text'
import { useIstClock } from '@/hooks/use-clock'

const navItems = [
  { label: 'Research', href: '/research' },
  { label: 'Launchpad', href: '/launchpad' },
  { label: 'Playlists', href: '/playlists' },
  { label: 'Network', href: '/network' },
  { label: 'Brain', href: '/brain' },
]

export function Navbar() {
  const time = useIstClock()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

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

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="nb-card sticky top-2 z-50 overflow-visible border-[var(--nb-ink)] bg-[var(--nb-cream)]/90 backdrop-blur-md sm:top-3"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--nb-phosphor)] to-transparent opacity-70" />

      <div className="flex min-h-14 items-center gap-3 px-3 sm:px-4 lg:min-h-16">
        <Link href="/" aria-label="Ansh Chhari — home" className="nb-focus group flex shrink-0 items-center gap-2.5">
          <span className="relative grid size-10 place-items-center border border-[var(--nb-ink)] bg-[var(--nb-title-bg)] text-[var(--nb-title-fg)] transition-colors group-hover:bg-[var(--nb-phosphor)] group-hover:text-[var(--nb-deep)]">
            <span className="nb-display text-[26px] leading-none">AC</span>
            <span aria-hidden="true" className="absolute -right-1 -top-1 size-2 rounded-full border border-[var(--nb-cream)] bg-[var(--nb-phosphor)] shadow-[0_0_8px_var(--nb-phosphor)]" />
          </span>
          <span className="flex flex-col leading-none">
            <GlitchText text="Ansh Chhari" className="nb-display text-[23px] tracking-tight sm:text-[25px]" hover />
            <span className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--nb-muted)]">Field console · AC-01</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden flex-1 items-center justify-center gap-6 lg:flex xl:gap-8">
          {navItems.map((item, index) => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} className="nb-navlink nb-focus group inline-flex items-baseline gap-1.5">
                <span aria-hidden="true" className="font-mono text-[9px] tracking-[0.1em] text-[var(--nb-phosphor)] opacity-70">0{index + 1}</span>
                <GlitchText text={item.label} hover />
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <div className="hidden items-center gap-2 border border-[var(--nb-line)] px-2.5 py-1.5 sm:flex" aria-label={`Current time ${time} IST`}>
            <span className="led" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums">{time} <span className="text-[var(--nb-muted)]">IST</span></span>
          </div>
          <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" className="nb-pill hidden min-h-10 py-1.5 xl:inline-flex">
            Connect <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <ThemeToggle />
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="nb-focus inline-flex size-11 items-center justify-center rounded-sm border border-[var(--nb-ink)] bg-[var(--nb-paper)] transition-colors hover:border-[var(--nb-phosphor)] hover:text-[var(--nb-phosphor)] lg:hidden"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden border-t border-[var(--nb-line)] lg:hidden"
          >
            <div className="flex max-h-[calc(100dvh-6rem)] flex-col gap-1.5 overflow-y-auto p-3">
              {navItems.map((item, index) => {
                const active = pathname === item.href
                return (
                  <motion.div key={item.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * index, duration: 0.25 }}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`nb-focus group flex min-h-13 items-center justify-between gap-3 rounded-sm border px-4 py-3 transition-colors ${active ? 'border-[var(--nb-phosphor)] bg-[var(--nb-phosphor-soft)]' : 'border-[var(--nb-line)] bg-[var(--nb-paper)] hover:border-[var(--nb-ink)]'}`}
                    >
                      <span className="flex items-baseline gap-3">
                        <span aria-hidden="true" className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--nb-phosphor)]">0{index + 1}</span>
                        <GlitchText text={item.label} className="nb-display text-2xl" hover />
                      </span>
                      <ArrowUpRight className="size-5 text-[var(--nb-muted)] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--nb-phosphor)]" aria-hidden="true" />
                    </Link>
                  </motion.div>
                )
              })}
              <div className="mt-1 flex items-center justify-between gap-3 border-t border-[var(--nb-line)] px-1 pt-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums text-[var(--nb-muted)]">{time} IST</span>
                <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="nb-pill nb-yellow min-h-11">
                  Instagram <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
