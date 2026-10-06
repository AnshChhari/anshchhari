'use client'

import { ArrowUpRight } from 'lucide-react'
import { GlobeIcon, Sparkle, Stagger, StaggerItem } from '@/components/brutal/ui'

export function TickerFooter() {
  const currentYear = new Date().getFullYear()

  const socialLinks = [
    { label: 'Instagram', href: 'https://instagram.com/anshchhari1' },
  ]

  return (
    <footer id="contact">
      {/* Four colour pills, like the reference's bottom row */}
      <Stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {/* Description */}
        <StaggerItem className="nb-lift-host h-full">
          <div className="nb-card nb-lift nb-orange flex h-full items-center gap-3 rounded-2xl px-4 py-3">
            <span className="nb-spin-slow inline-block shrink-0"><GlobeIcon className="size-8" /></span>
            <div>
              <h3 className="nb-kicker text-sm">Ansh Chhari</h3>
              <p className="nb-kicker font-semibold normal-case">Exploring the intersection of medicine, technology, and the future.</p>
            </div>
          </div>
        </StaggerItem>

        {/* Quick links */}
        <StaggerItem className="nb-lift-host h-full">
          <div className="nb-card nb-lift nb-blue flex h-full items-center gap-3 rounded-2xl px-4 py-3">
            <span className="nb-twinkle inline-block shrink-0"><Sparkle className="size-7" fill="var(--nb-paper)" /></span>
            <div>
              <h4 className="nb-kicker text-sm">Navigation</h4>
              <nav className="flex gap-4">
                {[{ label: 'Research', href: '#research' }, { label: 'Home', href: '#' }].map((item) => (
                  <a key={item.label} href={item.href} className="nb-navlink nb-focus">{item.label}</a>
                ))}
              </nav>
            </div>
          </div>
        </StaggerItem>

        {/* Social links */}
        <StaggerItem className="nb-lift-host h-full">
          <div className="nb-card nb-lift nb-pink flex h-full items-center gap-3 rounded-2xl px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full border-[2.5px] border-[var(--nb-ink)] bg-[var(--nb-paper)]"><ArrowUpRight className="size-4" aria-hidden="true" /></span>
            <div>
              <h4 className="nb-kicker text-sm">Connect</h4>
              {socialLinks.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="nb-navlink nb-focus">{link.label}</a>
              ))}
            </div>
          </div>
        </StaggerItem>

        {/* Bottom footer */}
        <StaggerItem className="nb-lift-host h-full">
          <div className="nb-card nb-lift nb-yellow flex h-full items-center gap-3 rounded-2xl px-4 py-3">
            <span className="nb-display grid h-9 shrink-0 place-items-center rounded-full bg-[var(--nb-ink)] px-2.5 text-sm text-[var(--nb-paper)]">AC</span>
            <div className="nb-kicker font-semibold normal-case">
              <p>Built with curiosity, caffeine and cinematic obsession.</p>
              <p className="mt-0.5 font-extrabold">&copy; {currentYear} Ansh Chhari. All rights reserved.</p>
            </div>
          </div>
        </StaggerItem>
      </Stagger>
    </footer>
  )
}
