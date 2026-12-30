'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { expandOmm, type ConstellationPayload } from '@/lib/mesh/omm.ts'
import type { AnalyzerParams, ComputeResult, GroundPoint, WorkerResponse } from '@/lib/mesh/types.ts'
import type { GlobeData } from '@/components/network/globe'

const Globe = dynamic(() => import('@/components/network/globe'), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center bg-[var(--nb-deep)] font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--nb-muted)]">
      Warming the globe…
    </div>
  ),
})

const SRC: GroundPoint = { label: 'New Delhi', lat: 28.6139, lon: 77.209 }
const DST: GroundPoint = { label: 'New York', lat: 40.7128, lon: -74.006 }
const PARAMS: AnalyzerParams = {
  maxRangeKm: 5000,
  terminalsPerSat: 4,
  grazingAltitudeKm: 80,
  candidatesPerSat: 10,
  minElevationDeg: 25,
  carrierMHz: 1990,
  arrayElements: 16,
}
const FRAME_INTERVAL_MS = 1200

type Status = 'idle' | 'loading' | 'live' | 'error'

/**
 * The same engine, worker and globe that drive /network: real Starlink orbital
 * elements propagated with SGP4, real inter-satellite links, real route
 * New Delhi → New York. Boots only when the card nears the viewport.
 */
export function RealGlobeSnapshot() {
  const hostRef = useRef<HTMLDivElement>(null)
  const visibleRef = useRef(false)
  const [armed, setArmed] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [info, setInfo] = useState<{ count: number; captured: string } | null>(null)
  const [data, setData] = useState<GlobeData | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? false
        if (visibleRef.current) setArmed(true)
      },
      { rootMargin: '220px 0px', threshold: 0.01 },
    )
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!armed) return
    setStatus('loading')

    let cancelled = false
    let ready = false
    let busy = false
    let frameId = 0
    let interval: number | undefined
    const worker = new Worker(new URL('../../lib/mesh/mesh.worker.ts', import.meta.url), { type: 'module' })

    function requestFrame() {
      if (busy || !ready || !visibleRef.current) return
      busy = true
      worker.postMessage({ type: 'compute', id: ++frameId, timeMs: Date.now(), params: PARAMS, src: SRC, dst: DST })
    }

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const message = event.data
      if (message.type === 'ready') {
        ready = true
        setStatus('live')
        requestFrame()
        interval = window.setInterval(requestFrame, FRAME_INTERVAL_MS)
      } else if (message.type === 'error') {
        setStatus('error')
      } else {
        busy = false
        const result = message as ComputeResult
        setData({
          positions: result.positions,
          validMask: result.validMask,
          edges: result.edges,
          routeNodes: result.route?.nodes ?? null,
        })
      }
    }
    worker.onerror = () => setStatus('error')

    ;(async () => {
      try {
        const response = await fetch('/data/starlink-snapshot.json')
        if (!response.ok) throw new Error('snapshot unavailable')
        const payload = (await response.json()) as ConstellationPayload
        if (cancelled) return
        setInfo({ count: payload.rows.length, captured: payload.fetchedAt })
        worker.postMessage({ type: 'init', records: expandOmm(payload) })
      } catch {
        if (!cancelled) setStatus('error')
      }
    })()

    return () => {
      cancelled = true
      if (interval) window.clearInterval(interval)
      worker.terminate()
    }
  }, [armed])

  return (
    <div ref={hostRef} className="relative h-[380px] w-full overflow-hidden bg-[var(--nb-deep)]">
      {armed ? (
        <Globe data={data} src={SRC} dst={DST} showLinks autoRotate />
      ) : (
        <div className="grid size-full place-items-center font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--nb-muted)]">
          Standby
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 sm:p-4">
        <span className="flex items-center gap-2 border border-[var(--nb-line)] bg-[var(--nb-paper)]/80 px-2.5 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] backdrop-blur-sm">
          <span aria-hidden="true" className={`led ${status === 'live' ? 'led-amber' : 'led-off'}`} />
          {status === 'live' ? 'Live SGP4' : status === 'error' ? 'Offline' : 'Propagating'}
        </span>
        <span className="border border-[var(--nb-line)] bg-[var(--nb-paper)]/80 px-2.5 py-1.5 text-right font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)] tabular-nums backdrop-blur-sm">
          {info ? `${info.count.toLocaleString('en-US')} sats` : '— sats'}
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-3 sm:p-4">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)]">
          New Delhi <span aria-hidden="true" className="text-[var(--nb-amber)]">→</span> New York
        </span>
        <span className="hidden font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)] sm:block">
          Drag to orbit
        </span>
      </div>

      {status === 'error' && (
        <p className="absolute inset-0 z-20 grid place-items-center bg-[var(--nb-deep)]/85 p-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--nb-muted)]">
          The orbit feed could not be loaded here. Open the navigation table for the full analyzer.
        </p>
      )}
    </div>
  )
}
