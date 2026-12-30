'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Pause, Play } from 'lucide-react'
import { Pop } from '@/components/brutal/ui'
import { GlitchText } from '@/components/glitch-text'

const FEED_FACTS = [
  { label: 'Loop', value: '7.8 s' },
  { label: 'Raster', value: '360 × 640' },
  { label: 'Ink', value: 'Blue on black' },
  { label: 'Audio', value: 'Muted' },
]

export function OperatorScan() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const playingRef = useRef(true)
  const inViewRef = useRef(false)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let reduceMotion = false
    try {
      reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {
      reduceMotion = false
    }
    if (reduceMotion) {
      playingRef.current = false
      setPlaying(false)
      video.pause()
      return
    }

    // Only decode frames while the feed is actually on screen and the tab is awake.
    const sync = () => {
      if (!video) return
      if (document.hidden || !inViewRef.current || !playingRef.current) {
        video.pause()
        return
      }
      if (video.paused) video.play().catch(() => {
        playingRef.current = false
        setPlaying(false)
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? false
        sync()
      },
      { threshold: 0.15 },
    )
    observer.observe(video)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      playingRef.current = true
      setPlaying(true)
      video.play().catch(() => {
        playingRef.current = false
        setPlaying(false)
      })
    } else {
      playingRef.current = false
      setPlaying(false)
      video.pause()
    }
  }

  return (
    <section aria-labelledby="scan-title" className="nb-card hud-corners relative overflow-hidden">
      <div className="console-bar relative z-10">
        <span className="flex items-center gap-2 text-[var(--nb-ink)]">
          <span className="led" aria-hidden="true" /> Operator scan · Feed 01
        </span>
        <span className="hidden sm:inline">Glyph reconstruction</span>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        {/* Video feed */}
        <figure className="relative flex items-center justify-center overflow-hidden border-b border-[var(--nb-line)] bg-[var(--nb-deep)] p-5 sm:p-7 lg:border-b-0 lg:border-r">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(58% 52% at 50% 46%, color-mix(in oklab, var(--nb-info) 18%, transparent), transparent 72%)' }}
          />

          <div className="relative h-[400px] shrink-0 sm:h-[500px]" style={{ aspectRatio: '9 / 16' }}>
            <div className="hud-corners relative size-full overflow-hidden border border-[var(--nb-line)] bg-black">
              <video
                ref={videoRef}
                className="operator-video size-full object-cover"
                muted
                loop
                playsInline
                disablePictureInPicture
                preload="metadata"
                poster="/media/operator-scan-poster.jpg"
                onTimeUpdate={(event) => {
                  if (timeRef.current) timeRef.current.textContent = `${event.currentTarget.currentTime.toFixed(2).padStart(5, '0')} s`
                }}
                aria-label="Looping glyph reconstruction of the operator: a human silhouette drawn in blue characters, dissolving and reforming."
              >
                <source src="/media/operator-scan.mp4" type="video/mp4" />
              </video>
              <span aria-hidden="true" className="scanlines absolute inset-0 opacity-35" />
              <span aria-hidden="true" className="scan-bar" />

              <span className="pointer-events-none absolute left-2 top-2 font-mono text-[8.5px] font-semibold uppercase tracking-[0.2em] text-white/70">src · 001</span>
              <span ref={timeRef} className="pointer-events-none absolute bottom-2 left-2 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] tabular-nums text-white/75">
                00.00 s
              </span>
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? 'Pause operator scan' : 'Play operator scan'}
                className="absolute bottom-2 right-2 grid size-9 place-items-center border border-white/35 bg-black/55 text-white transition-colors hover:border-[var(--nb-phosphor)] hover:text-[var(--nb-phosphor)]"
              >
                {playing ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5" />}
              </button>
            </div>
          </div>
        </figure>

        {/* Copy + blueprint plate */}
        <div className="flex flex-col gap-5 p-5 sm:gap-6 sm:p-7">
          <Pop className="flex flex-col gap-2.5">
            <p className="nb-kicker text-[var(--nb-red)]">Operator · visual</p>
            <h2 id="scan-title" className="nb-h2 max-w-[20ch]">
              <GlitchText text="A person, rebuilt out of characters." variant="strong" hover />
            </h2>
            <p className="nb-small max-w-xl text-[var(--nb-muted)]">
              Every frame of this loop is a silhouette re-inked in glyphs, then wiped back to black &mdash; a sketch of a signal rather than a photograph of a face. It runs beside the console as a reminder of the whole method here: read the signal, reconstruct what carried it.
            </p>
          </Pop>

          <div className="mt-auto grid gap-4 sm:grid-cols-[minmax(0,212px)_minmax(0,1fr)] sm:gap-6">
            <figure className="flex flex-col gap-2.5">
              <div className="relative overflow-hidden border border-[var(--nb-line)] bg-[var(--nb-deep)]">
                <Image
                  src="/media/neural-net.png"
                  alt="Blueprint of a layered neural network: seven columns of circular nodes joined by dense connections on black."
                  width={512}
                  height={512}
                  sizes="(min-width: 640px) 212px, 60vw"
                  className="block h-auto w-full opacity-90"
                />
                <span aria-hidden="true" className="scanlines absolute inset-0 opacity-40" />
              </div>
              <figcaption className="nb-micro max-w-[30ch]">
                Fig. 01 &mdash; signal topology, seven layers. The live version runs at the top of this page.
              </figcaption>
            </figure>

            <dl className="grid grid-cols-2 content-start gap-x-5 gap-y-4">
              {FEED_FACTS.map((fact) => (
                <div key={fact.label} className="border-t border-[var(--nb-line)] pt-2.5">
                  <dt className="nb-micro">{fact.label}</dt>
                  <dd className="mt-1.5 font-display text-[20px] leading-none text-[var(--nb-ink)]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
