'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Pop } from '@/components/brutal/ui'
import { GlitchText } from '@/components/glitch-text'
import { EegSnapshot, GlobeSnapshot } from '@/components/console/static-snapshots'

export function InstrumentDeck() {
  return (
    <section aria-labelledby="labs-title" className="flex flex-col gap-4 sm:gap-5">
      <Pop className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="flex flex-col gap-2">
          <p className="nb-kicker text-[var(--nb-red)]">Two labs · captured snapshots</p>
          <h2 id="labs-title" className="nb-h2">
            <GlitchText text="Real data, captured live." variant="strong" hover />
          </h2>
        </div>
        <p className="nb-small max-w-sm text-[var(--nb-muted)] sm:text-right">
          Not illustrations: stills captured from the same engines and the same data as the lab pages &mdash; a real
          Starlink catalogue and a real PhysioNet recording. Open either lab to run them live.
        </p>
      </Pop>

      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <Pop>
          <article className="nb-card hud-corners flex h-full flex-col overflow-hidden">
            <div className="console-bar relative z-10">
              <span className="flex items-center gap-2 text-[var(--nb-ink)]">
                <span className="led led-amber" aria-hidden="true" /> Orbital mesh
              </span>
              <span className="hidden sm:inline">Navigation table</span>
            </div>

            <GlobeSnapshot />

            <div className="flex flex-1 flex-col gap-3 border-t border-[var(--nb-line)] p-4 sm:p-5">
              <h3 className="nb-h3">
                <GlitchText text="Mesh network analyzer" hover />
              </h3>
              <p className="nb-small max-w-md text-[var(--nb-muted)]">
                Real Starlink orbits propagated with SGP4 in your browser, laser inter-satellite links, the lowest-latency route between two cities, and the Doppler a phone on the ground would see.
              </p>
              <Link href="/network" data-cursor="ROUTE" className="nb-pill mt-auto self-start">
                Open the navigation table
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </article>
        </Pop>

        <Pop delay={0.06}>
          <article className="nb-card hud-corners flex h-full flex-col overflow-hidden">
            <div className="console-bar relative z-10">
              <span className="flex items-center gap-2 text-[var(--nb-ink)]">
                <span className="led" aria-hidden="true" /> Neuro scope · real recording
              </span>
              <span className="hidden sm:inline">S001R02 · eyes closed</span>
            </div>

            <EegSnapshot />

            <div className="flex flex-1 flex-col gap-3 border-t border-[var(--nb-line)] p-4 sm:p-5">
              <h3 className="nb-h3">
                <GlitchText text="Brain signal lab" hover />
              </h3>
              <p className="nb-small max-w-md text-[var(--nb-muted)]">
                Eight channels of a real 61-second resting recording, eyes closed, decoded in the browser: brainwave bands, the alpha effect, and a mini left/right BCI decoder.
              </p>
              <Link href="/brain" data-cursor="DECODE" className="nb-pill mt-auto self-start">
                Open the brain lab
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </article>
        </Pop>
      </div>
    </section>
  )
}
