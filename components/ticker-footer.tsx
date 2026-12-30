'use client'

import Link from 'next/link'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { useIstClock } from '@/hooks/use-clock'
import { GlitchText } from '@/components/glitch-text'

const indexLinks = [
  { label: 'Research', href: '/research' },
  { label: 'Launchpad', href: '/launchpad' },
  { label: 'Playlists', href: '/playlists' },
  { label: 'Network', href: '/network' },
  { label: 'Brain', href: '/brain' },
]

const socialLinks = [
  { label: 'Instagram', href: 'https://instagram.com/anshchhari1' },
  { label: 'GitHub', href: 'https://github.com/AnshChhari' },
]

export function TickerFooter() {
  const currentYear = new Date().getFullYear()
  const time = useIstClock()

  return (
    <footer id="contact" className="nb-card hud-corners relative overflow-hidden border-[var(--nb-ink)]">
      <div className="console-bar">
        <span className="flex items-center gap-2 text-[var(--nb-ink)]"><span className="led" aria-hidden="true" /> End of transmission</span>
        <span className="hidden sm:inline">Field console · Unit AC-01</span>
        <span>Status · nominal</span>
      </div>

      <div className="grid gap-7 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-[1.35fr_1fr_1fr] lg:gap-8 lg:p-8">
        <div>
          <p className="nb-kicker text-[var(--nb-red)]">Ansh Chhari · Field notes</p>
          <p className="nb-display mt-2 text-[46px] uppercase leading-[0.84] sm:text-[56px]">
            <GlitchText text="Ansh Chhari" variant="strong" hover />
            <span aria-hidden="true" className="cursor-block ml-1.5" />
          </p>
          <p className="nb-small mt-3 max-w-sm text-[var(--nb-muted)]">
            Exploring the intersection of medicine, technology, and the future &mdash; one instrument at a time.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <p className="nb-kicker text-[var(--nb-muted)]">Index</p>
          <ul className="mt-3 flex flex-col">
            {indexLinks.map((link, index) => (
              <li key={link.href}>
                <Link href={link.href} className="nb-focus group flex items-center gap-2.5 border-b border-[var(--nb-line)] py-2 last:border-b-0">
                  <span aria-hidden="true" className="font-mono text-[10px] font-semibold tabular-nums text-[var(--nb-phosphor)]">0{index + 1}</span>
                  <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-ink)] transition-colors group-hover:text-[var(--nb-phosphor)]">{link.label}</span>
                  <ArrowUpRight aria-hidden="true" className="ml-auto size-4 text-[var(--nb-muted)] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--nb-phosphor)]" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col">
          <p className="nb-kicker text-[var(--nb-muted)]">Open channel</p>
          <div className="mt-3 flex flex-col gap-2">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="nb-focus group flex items-center justify-between gap-3 border border-[var(--nb-line)] bg-[var(--nb-paper)] px-3.5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[var(--nb-ink)] hover:bg-[var(--nb-ink)] hover:text-[var(--nb-paper)]"
              >
                {link.label}
                <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
          <p className="nb-small mt-4 text-[var(--nb-muted)]">Built with curiosity, caffeine and cinematic obsession.</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-[var(--nb-line)] px-5 py-3.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[var(--nb-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <span className="flex items-center gap-2"><span aria-hidden="true" className="led" /> {time} IST</span>
        <span>&copy; {currentYear} Ansh Chhari. All rights reserved.</span>
        <a href="#main-content" className="nb-focus group inline-flex items-center gap-1.5 text-[var(--nb-ink)] transition-colors hover:text-[var(--nb-phosphor)]">
          Back to top <ArrowUp aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5" />
        </a>
      </div>
    </footer>
  )
}
