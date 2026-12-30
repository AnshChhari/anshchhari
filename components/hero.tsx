'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, type Variants } from 'framer-motion'
import { ArrowUpRight, BookOpen, Brain, Network, Rocket, Youtube } from 'lucide-react'
import { NeuralMap } from '@/components/console/neural-map'

const portraitUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image.png-0adouLgYN0n7yq6gTNl5CUfl9vH1QE.webp'

const sectors = [
  { href: '/research', label: 'Research', hint: 'Papers & notes', icon: BookOpen },
  { href: '/launchpad', label: 'Launchpad', hint: 'Mission ledger', icon: Rocket },
  { href: '/playlists', label: 'Playlists', hint: 'Lecture reels', icon: Youtube },
  { href: '/network', label: 'Network', hint: 'Orbital mesh', icon: Network },
  { href: '/brain', label: 'Brain', hint: 'EEG · BCI', icon: Brain },
]

const choices = [
  { href: '/research', label: 'Read' },
  { href: '/launchpad', label: 'Launch' },
  { href: '/playlists', label: 'Listen' },
  { href: '/network', label: 'Route' },
  { href: '/brain', label: 'Decode' },
]

const attributes = [
  { label: 'Curiosity', value: 96 },
  { label: 'Systems', value: 88 },
  { label: 'Signal', value: 82 },
  { label: 'Empathy', value: 91 },
]

const threads = [
  'Ternary Relational Networks',
  'EEG → left / right decoder',
  'Starlink laser-mesh routing',
  'Philosophy of mind',
]

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
}

function Typewriter({ text, speed = 20, delay = 550 }: { text: string; speed?: number; delay?: number }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length)
      return
    }
    let index = 0
    let interval: number | undefined
    const startTimer = window.setTimeout(() => {
      interval = window.setInterval(() => {
        index += 1
        setCount(index)
        if (index >= text.length && interval) window.clearInterval(interval)
      }, speed)
    }, delay)
    return () => {
      window.clearTimeout(startTimer)
      if (interval) window.clearInterval(interval)
    }
  }, [text, speed, delay])

  return (
    <span>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="cursor-block" />
    </span>
  )
}

export function Hero() {
  const cardRef = useRef<HTMLElement>(null)
  const spotRef = useRef<HTMLDivElement>(null)
  const spotFrame = useRef(0)
  const pointerPos = useRef({ x: 0, y: 0 })

  // The spotlight is a GPU-composited layer moved with translate3d: updating a
  // radial-gradient centre instead would repaint the whole hero on every move.
  useEffect(() => {
    const card = cardRef.current
    const spot = spotRef.current
    if (!card || !spot) return
    const rect = card.getBoundingClientRect()
    spot.style.transform = `translate3d(${Math.round(rect.width * 0.5)}px, ${Math.round(rect.height * 0.34)}px, 0)`
    spot.dataset.active = 'true'
    return () => {
      if (spotFrame.current) cancelAnimationFrame(spotFrame.current)
    }
  }, [])

  function applySpotlight() {
    spotFrame.current = 0
    const card = cardRef.current
    const spot = spotRef.current
    if (!card || !spot) return
    const rect = card.getBoundingClientRect()
    spot.style.transform = `translate3d(${Math.round(pointerPos.current.x - rect.left)}px, ${Math.round(pointerPos.current.y - rect.top)}px, 0)`
  }

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    pointerPos.current.x = event.clientX
    pointerPos.current.y = event.clientY
    const spot = spotRef.current
    if (spot && spot.dataset.active !== 'true') spot.dataset.active = 'true'
    if (!spotFrame.current) spotFrame.current = requestAnimationFrame(applySpotlight)
  }

  function handlePointerLeave(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    const spot = spotRef.current
    if (spot) spot.dataset.active = 'false'
  }

  return (
    <motion.section
      ref={cardRef}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-labelledby="hero-title"
      className="nb-card hud-corners relative border-[var(--nb-ink)]"
    >
      {/* cursor-following console spotlight */}
      <div ref={spotRef} aria-hidden="true" className="hero-spot z-0" data-active="false" />

      {/* system strip */}
      <div className="console-bar relative z-10">
        <span className="flex items-center gap-2 whitespace-nowrap text-[var(--nb-ink)]"><span className="led" aria-hidden="true" /> Night watch<span className="hidden sm:inline"> · open channel</span></span>
        <span className="hidden whitespace-nowrap md:inline">Pioneer console · Unit AC-01</span>
        <span className="whitespace-nowrap tabular-nums">17.4°N · 78.5°E</span>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)_minmax(0,262px)]">
        {/* ── Identity ── */}
        <motion.div variants={itemVariants} className="flex flex-col gap-4 border-b border-[var(--nb-line)] p-5 sm:p-6 md:col-start-1 md:row-start-1 md:border-r lg:border-b-0">
          <div>
            <p className="nb-kicker flex items-center gap-2 text-[var(--nb-red)]">
              Field notes · Vol. 01
            </p>
            <h1 id="hero-title" aria-label="Ansh Chhari" className="nb-display mt-2.5 text-[clamp(4.2rem,9vw,5.2rem)] uppercase leading-[0.8]">
              <span aria-hidden="true" className="block overflow-hidden pb-1.5"><span className="glitch-text block" data-text="Ansh">Ansh</span></span>
              <span aria-hidden="true" className="block overflow-hidden pb-1.5"><span className="glitch-text block" data-text="Chhari">Chhari</span></span>
            </h1>
            <p className="mt-3.5 font-display text-[21px] leading-[1.08] text-[var(--nb-ink)] sm:mt-4 sm:text-[24px]">
              Science, systems, and questions worth following.
            </p>
            <p className="nb-small mt-2 text-[var(--nb-muted)] sm:mt-2.5">
              A 17-year-old tinkerer exploring artificial intelligence, satellite networks, brain&ndash;computer interfaces, philosophy, and psychology.
            </p>
          </div>

          <nav aria-label="Sector shortcuts" className="mt-auto border-t border-[var(--nb-line)] pt-3">
            <p className="nb-kicker mb-1 flex items-center justify-between text-[var(--nb-muted)]">
              <span>Sector map</span>
              <span className="text-[var(--nb-phosphor)]">05 open</span>
            </p>
            <ul className="flex flex-col">
              {sectors.map((sector, index) => (
                <li key={sector.href}>
                  <Link href={sector.href} data-cursor={sector.label.toUpperCase()} className="nb-focus group flex items-center gap-2.5 border-b border-[var(--nb-line)] py-2 last:border-b-0">
                    <span aria-hidden="true" className="w-5 font-mono text-[10px] font-semibold tabular-nums text-[var(--nb-phosphor)]">0{index + 1}</span>
                    <sector.icon aria-hidden="true" className="size-4 text-[var(--nb-muted)] transition-colors group-hover:text-[var(--nb-phosphor)]" />
                    <span className="font-display text-[21px] leading-none transition-transform duration-200 group-hover:translate-x-1">{sector.label}</span>
                    <span className="ml-auto hidden font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)] opacity-0 transition-opacity group-hover:opacity-100 sm:inline">{sector.hint}</span>
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-[var(--nb-muted)] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--nb-phosphor)]" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </motion.div>

        {/* ── Neural map ── */}
        <motion.div
          variants={itemVariants}
          className="relative flex min-h-[320px] flex-col overflow-hidden border-b border-[var(--nb-line)] sm:min-h-[420px] md:order-3 md:col-span-2 md:col-start-1 md:row-start-2 lg:order-none lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:min-h-[540px] lg:border-b-0 lg:border-r"
          style={{ background: 'radial-gradient(62% 58% at 50% 50%, color-mix(in oklab, var(--nb-phosphor) 8%, transparent), transparent 72%)' }}
        >
          <NeuralMap className="absolute inset-0 z-0" />

          <div className="pointer-events-none relative z-10 flex items-start justify-between gap-3 p-4 sm:p-5">
            <div>
              <p className="nb-kicker flex items-center gap-2 text-[var(--nb-ink)]"><span className="led" aria-hidden="true" /> Neural map</p>
              <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[var(--nb-muted)]">Forward + backprop · live</p>
            </div>
            <div className="text-right font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--nb-muted)]">
              <p>7 layers · 41 nodes</p>
              <p className="mt-1 text-[var(--nb-phosphor)]">Core layer 04</p>
            </div>
          </div>

          <span aria-hidden="true" className="vert-label pointer-events-none absolute right-2.5 top-1/2 z-10 hidden -translate-y-1/2 font-mono text-[9px] font-semibold uppercase text-[var(--nb-muted)] opacity-70 lg:block">
            Neural map · AC-01
          </span>

          <div className="pointer-events-none relative z-10 mt-auto flex flex-wrap items-end justify-between gap-2 p-4 sm:p-5">
            <ul className="flex items-center gap-4 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)]">
              <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--nb-phosphor)] shadow-[0_0_8px_var(--nb-phosphor)]" /> Forward</li>
              <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--nb-phosphor)] opacity-60" /> Weight</li>
              <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-1.5 rounded-full border border-[var(--nb-phosphor)]" /> Backprop</li>
            </ul>
            <p className="hidden font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)] sm:block">Click the map to fire a wave</p>
          </div>
        </motion.div>

        {/* ── Operator sheet ── */}
        <motion.aside
          variants={itemVariants}
          aria-label="Operator sheet"
          className="flex flex-col gap-4 border-b border-[var(--nb-line)] p-5 sm:p-6 md:order-2 md:col-start-2 md:row-start-1 lg:order-none lg:col-start-3 lg:row-start-1 lg:border-b-0"
        >
          <div className="flex items-start gap-3">
            <span className="relative block size-[70px] shrink-0 overflow-hidden border border-[var(--nb-ink)] bg-[var(--nb-ink)]">
              <Image
                src={portraitUrl}
                alt=""
                fill
                unoptimized
                sizes="70px"
                className="duotone object-cover object-[50%_16%] opacity-90 mix-blend-luminosity"
              />
              <span aria-hidden="true" className="scanlines absolute inset-0" />
            </span>
            <div className="min-w-0">
              <p className="nb-kicker text-[var(--nb-muted)]">Operator · 01</p>
              <p className="nb-display mt-1 text-[30px] leading-none">Ansh Chhari</p>
              <p className="mt-1.5 font-mono text-[9.5px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-[var(--nb-muted)]">LVL 17 · Med student · India</p>
            </div>
          </div>

          <div className="border-t border-[var(--nb-line)] pt-4">
            <p className="nb-kicker flex items-center justify-between text-[var(--nb-muted)]"><span>Operator attributes</span><span>100 max</span></p>
            <ul className="mt-3 flex flex-col gap-2.5">
              {attributes.map((attribute, attributeIndex) => {
                const filled = Math.round(attribute.value / 10)
                return (
                  <li key={attribute.label}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--nb-ink)]">{attribute.label}</span>
                      <span className="font-display text-[19px] leading-none tabular-nums text-[var(--nb-phosphor)]">{attribute.value}</span>
                    </div>
                    <div className="seg-track mt-1.5" role="img" aria-label={`${attribute.label}: ${attribute.value} out of 100`}>
                      {Array.from({ length: 10 }, (_, cell) => (
                        <motion.span
                          key={cell}
                          aria-hidden="true"
                          className="seg-cell"
                          data-on={cell < filled}
                          initial={{ opacity: 0, scaleY: 0.2 }}
                          animate={{ opacity: 1, scaleY: 1 }}
                          transition={{ delay: 0.55 + attributeIndex * 0.12 + cell * 0.035, duration: 0.3, ease: 'easeOut' }}
                        />
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="mt-auto border-t border-[var(--nb-line)] pt-4">
            <p className="nb-kicker text-[var(--nb-muted)]">Current threads</p>
            <ul className="mt-2.5 flex flex-col gap-2">
              {threads.map((thread, index) => (
                <li key={thread} className="flex items-center gap-2.5 text-[11.5px] leading-snug text-[var(--nb-ink)]">
                  <span aria-hidden="true" className={`led ${index % 2 === 1 ? 'led-amber' : ''}`} style={{ animationDelay: `${index * 0.45}s` }} />
                  {thread}
                </li>
              ))}
            </ul>
          </div>
        </motion.aside>

        {/* ── Dialogue bar ── */}
        <motion.div
          variants={itemVariants}
          className="relative z-10 flex flex-col gap-3 border-t border-[var(--nb-line)] p-4 sm:p-5 lg:col-span-3 lg:flex-row lg:items-center lg:justify-between"
          style={{ background: 'color-mix(in oklab, var(--nb-paper) 55%, transparent)' }}
        >
          <p className="max-w-2xl font-display text-[19px] leading-[1.12] text-[var(--nb-ink)] sm:text-[23px] sm:leading-[1.08] lg:text-[25px]">
            <span aria-hidden="true" className="mr-2 text-[var(--nb-phosphor)]">&gt;</span>
            <Typewriter text="You arrive at the edge of the map. Five sectors are open — the archive, the sky, the mesh, the brain, the lecture hall. Where to?" />
          </p>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            {choices.map((choice, index) => (
              <Link
                key={choice.href}
                href={choice.href}
                data-cursor={choice.label.toUpperCase()}
                className="nb-focus group inline-flex items-center gap-1.5 border border-[var(--nb-line)] bg-[var(--nb-paper)] px-3 py-2.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--nb-muted)] transition-all duration-200 hover:border-[var(--nb-ink)] hover:bg-[var(--nb-ink)] hover:text-[var(--nb-paper)] hover:shadow-[0_0_20px_var(--nb-phosphor-soft)]"
              >
                <span aria-hidden="true" className="text-[var(--nb-phosphor)] group-hover:text-[var(--nb-paper)]">0{index + 1}</span>
                {choice.label}
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  )
}
