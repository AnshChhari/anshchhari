'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen, Brain, Network, Rocket, Youtube } from 'lucide-react'
import { Pop, Stagger, StaggerItem } from '@/components/brutal/ui'

const topics = [
  { href: '/research', label: 'Research', description: 'Papers, experiments, and working notes.', icon: BookOpen, color: 'nb-pink' },
  { href: '/launchpad', label: 'Launchpad', description: 'Missions, launch windows, and orbital hardware.', icon: Rocket, color: 'nb-teal' },
  { href: '/playlists', label: 'Playlists', description: 'Lectures worth making time for.', icon: Youtube, color: 'nb-yellow' },
  { href: '/network', label: 'Mesh network', description: 'Satellite routes, signal paths, and Doppler.', icon: Network, color: 'nb-blue' },
  { href: '/brain', label: 'Brain lab', description: 'EEG recordings and a small BCI decoder.', icon: Brain, color: 'nb-pink' },
]

export function TopicHub() {
  return (
    <section className="grid gap-5 lg:grid-cols-[1.05fr_.95fr] lg:gap-6">
      <Pop as="article" className="nb-card nb-shadow relative min-h-[360px] overflow-hidden sm:min-h-[440px]">
        <Image
          src="/images/archive-observatory.png"
          loading="eager"
          alt="Archival photograph of a brass telescope inside a historic observatory"
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover contrast-[1.08] sepia-[.12]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/5" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-[var(--nb-paper)] sm:p-7">
          <p className="nb-kicker text-[var(--nb-yellow)]">The observatory · Archive image</p>
          <h2 className="nb-display mt-2 max-w-lg text-4xl leading-[.95] sm:text-6xl">Look closer.<br />Ask better.</h2>
          <p className="nb-small mt-3 max-w-md text-[var(--nb-paper)]">A field notebook for ideas that reach from the brain to the edge of orbit.</p>
        </div>
      </Pop>

      <div className="flex flex-col gap-4 lg:gap-5">
        <Pop className="nb-card nb-title-panel nb-shadow flex items-end justify-between gap-4 p-5 sm:p-6">
          <div>
            <p className="nb-kicker text-[var(--nb-yellow)]">Index · 01—05</p>
            <h2 className="nb-display mt-2 text-3xl sm:text-4xl">Explore the notebook</h2>
          </div>
          <span className="hidden border-l border-white/50 pl-4 font-mono text-xs tracking-widest sm:block">SCIENCE<br />&amp; SYSTEMS</span>
        </Pop>

        <Pop className="nb-card nb-paper flex-1 p-3 sm:p-4" delay={0.05}>
          <Stagger className="flex h-full flex-col gap-2">
            {topics.map(({ href, label, description, icon: Icon, color }, index) => (
              <StaggerItem key={href} className="flex-1">
                <Link href={href} className="nb-card nb-lift nb-focus group flex h-full items-center gap-3 p-3 shadow-[2px_2px_0_var(--nb-shadow)] transition-colors hover:bg-[var(--nb-cream)] sm:gap-4 sm:p-4">
                  <span className={`grid size-11 shrink-0 place-items-center border-2 border-[var(--nb-ink)] ${color}`}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="nb-kicker block text-[10px] text-[var(--nb-red)]">Entry 0{index + 1}</span>
                    <span className="nb-display mt-0.5 block text-xl">{label}</span>
                    <span className="nb-small mt-0.5 block">{description}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </Pop>
      </div>
    </section>
  )
}
