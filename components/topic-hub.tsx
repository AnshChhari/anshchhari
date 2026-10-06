'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, Brain, Network, Rocket, Youtube } from 'lucide-react'
import { BounceLetters, Pop, PointerParallax, RocketScene, Smiley, SmileyFlower, Sparkle, Stagger, StaggerItem, Starburst, StickerPop, Tilt } from '@/components/brutal/ui'

const topics = [
  { href: '/research', label: 'Research', description: 'One paper, carefully tested.', icon: BookOpen, color: 'nb-pink' },
  { href: '/launchpad', label: 'Launchpad', description: 'Upcoming missions and launch windows.', icon: Rocket, color: 'nb-teal' },
  { href: '/playlists', label: 'Playlists', description: 'Lectures worth making time for.', icon: Youtube, color: 'nb-yellow' },
  { href: '/network', label: 'Mesh Network', description: 'Live Starlink laser mesh, routing and Doppler.', icon: Network, color: 'nb-blue' },
  { href: '/brain', label: 'Brain Lab', description: 'Real EEG, brainwaves and a mini BCI decoder.', icon: Brain, color: 'nb-pink' },
]

export function TopicHub() {
  return (
    <section className="grid gap-4 lg:grid-cols-[1.45fr_1fr] lg:gap-6">
      {/* Illustration panel */}
      <Pop className="nb-card nb-pink nb-halftone relative min-h-[260px] sm:min-h-[360px]">
        <PointerParallax className="absolute inset-0" strength={16}><RocketScene className="size-full" /></PointerParallax>
        <StickerPop className="absolute left-3 top-3 sm:left-5 sm:top-5" rotate={-12} delay={0.4}>
          <Starburst fill="var(--nb-blue)" className="size-24 sm:size-32" textClass="text-sm sm:text-lg">Explore <Smiley className="mx-auto mt-1 size-5" /></Starburst>
        </StickerPop>
        <StickerPop className="absolute bottom-4 left-4" rotate={-6} delay={0.6}>
          <Sparkle className="size-8" fill="var(--nb-yellow)" />
        </StickerPop>
      </Pop>

      <div className="flex flex-col gap-4 lg:gap-6">
        {/* Heading bar ("STAY POSITIVE") */}
        <Pop className="nb-card nb-teal flex items-center justify-between gap-3 px-5 py-4" delay={0.05}>
          <h2 className="nb-display text-3xl sm:text-4xl"><BounceLetters text="Pick a place to start." delay={0.1} /></h2>
          <StickerPop rotate={0} delay={0.5}><SmileyFlower className="nb-spin-slow size-14 shrink-0 sm:size-16" /></StickerPop>
        </Pop>

        {/* Topic links */}
        <Pop className="nb-card nb-orange flex-1 p-4 sm:p-5" delay={0.1}>
          <Stagger className="flex h-full flex-col gap-3">
            {topics.map(({ href, label, description, icon: Icon, color }) => (
              <StaggerItem key={href} className="flex-1">
                <Tilt className="h-full" max={7}>
                <Link href={href} className="nb-card nb-lift nb-focus group flex h-full items-center gap-4 p-4 shadow-[3px_3px_0_var(--nb-ink)]">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-full border-[2.5px] border-[var(--nb-ink)] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 ${color}`}><Icon className="size-5" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="nb-display block text-xl">{label}</span>
                    <span className="nb-small mt-1 block">{description}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                </Tilt>
              </StaggerItem>
            ))}
          </Stagger>
        </Pop>
      </div>
    </section>
  )
}
