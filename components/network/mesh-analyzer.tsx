'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { ArrowLeftRight, LocateFixed, Pause, Play, RotateCcw } from 'lucide-react'
import { BounceLetters, Pop, Sparkle } from '@/components/brutal/ui'
import { LineChart } from '@/components/charts/charts'
import { expandOmm, type ConstellationPayload } from '@/lib/mesh/omm.ts'
import { arrayFactor, FIBER_GROUP_INDEX, MAX_ALTITUDE_KM, MIN_ALTITUDE_KM } from '@/lib/mesh/physics.ts'
import type { AnalyzerParams, ComputeResult, GroundPoint, WorkerResponse } from '@/lib/mesh/types.ts'

const Globe = dynamic(() => import('./globe'), {
  ssr: false,
  loading: () => <div className="grid size-full place-items-center bg-[var(--nb-paper)] text-sm font-bold text-[var(--nb-ink)]">Loading globe…</div>,
})

const CITIES: GroundPoint[] = [
  { label: 'New Delhi', lat: 28.6139, lon: 77.209 },
  { label: 'Mumbai', lat: 19.076, lon: 72.8777 },
  { label: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { label: 'Dubai', lat: 25.2048, lon: 55.2708 },
  { label: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { label: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { label: 'Sydney', lat: -33.8688, lon: 151.2093 },
  { label: 'Johannesburg', lat: -26.2041, lon: 28.0473 },
  { label: 'Frankfurt', lat: 50.1109, lon: 8.6821 },
  { label: 'London', lat: 51.5074, lon: -0.1278 },
  { label: 'Reykjavik', lat: 64.1466, lon: -21.9426 },
  { label: 'New York', lat: 40.7128, lon: -74.006 },
  { label: 'San Francisco', lat: 37.7749, lon: -122.4194 },
  { label: 'São Paulo', lat: -23.5505, lon: -46.6333 },
]

const DEFAULT_PARAMS: AnalyzerParams = {
  maxRangeKm: 5000,
  terminalsPerSat: 4,
  grazingAltitudeKm: 80,
  candidatesPerSat: 10,
  minElevationDeg: 25,
  carrierMHz: 1990,
  arrayElements: 16,
}

type DataInfo = { source: string; sourceUrl: string; fetchedAt: string; snapshot: boolean; count: number; epochMin?: string; epochMax?: string }

const nf = (v: number, digits = 0) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
const utc = (ms: number) => new Date(ms).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
const hoursAgo = (iso: string, now: number) => (now - Date.parse(iso.endsWith('Z') ? iso : `${iso}Z`)) / 3_600_000

function Stat({ label, value, sub, tone = 'nb-paper' }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className={`nb-card ${tone} p-3`}>
      <p className="nb-kicker text-[11px]">{label}</p>
      <p className="nb-display mt-1 text-2xl leading-none">{value}</p>
      {sub && <p className="mt-1 text-xs font-semibold opacity-80">{sub}</p>}
    </div>
  )
}

function Slider({ label, value, min, max, step, unit, onChange, note }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void; note: string }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span className="nb-kicker">{label}</span>
        <span className="nb-display text-lg tabular-nums">{nf(value)} {unit}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-[var(--nb-ink)]" />
      <span className="block text-xs opacity-75">{note}</span>
    </label>
  )
}

export function MeshAnalyzer() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [message, setMessage] = useState('Downloading Starlink orbital elements…')
  const [info, setInfo] = useState<DataInfo | null>(null)
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [src, setSrc] = useState<GroundPoint>(CITIES[0])
  const [dst, setDst] = useState<GroundPoint>(CITIES[11])
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [showLinks, setShowLinks] = useState(true)
  const [result, setResult] = useState<ComputeResult | null>(null)
  const [clockNow, setClockNow] = useState(0) // set on the client only, so prerendered HTML has no timestamp

  const workerRef = useRef<Worker | null>(null)
  const busyRef = useRef(false)
  const idRef = useRef(0)
  const clock = useRef({ base: Date.now(), anchor: 0, playing: true, speed: 1 })
  const latest = useRef({ params, src, dst })
  latest.current = { params, src, dst }

  const simTime = () => {
    const c = clock.current
    return c.playing ? c.base + (performance.now() - c.anchor) * c.speed : c.base
  }
  const reanchor = (patch: Partial<{ playing: boolean; speed: number; base: number }>) => {
    const c = clock.current
    c.base = patch.base ?? simTime()
    c.anchor = performance.now()
    if (patch.playing !== undefined) c.playing = patch.playing
    if (patch.speed !== undefined) c.speed = patch.speed
  }

  // worker + data
  useEffect(() => {
    clock.current.anchor = performance.now()
    const worker = new Worker(new URL('../../lib/mesh/mesh.worker.ts', import.meta.url), { type: 'module' })
    workerRef.current = worker
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data
      if (msg.type === 'ready') {
        setInfo((prev) => (prev ? { ...prev, count: msg.total, epochMin: msg.epochMin, epochMax: msg.epochMax } : prev))
        setStatus('ready')
      } else if (msg.type === 'result') {
        busyRef.current = false
        setResult(msg)
      } else {
        busyRef.current = false
        setStatus('error')
        setMessage(msg.message)
      }
    }
    worker.onerror = (event) => {
      setStatus('error')
      setMessage(event.message || 'The analysis worker failed to start.')
    }

    let cancelled = false
    ;(async () => {
      let payload: ConstellationPayload | null = null
      try {
        const response = await fetch('/api/constellation')
        if (response.ok) payload = await response.json()
      } catch {
        // fall through to the bundled snapshot
      }
      if (!payload) {
        try {
          const response = await fetch('/data/starlink-snapshot.json')
          if (response.ok) payload = { ...(await response.json()), snapshot: true }
        } catch {
          // handled below
        }
      }
      if (cancelled) return
      if (!payload) {
        setStatus('error')
        setMessage('Could not load orbital data from CelesTrak or the bundled snapshot.')
        return
      }
      setInfo({ source: payload.source, sourceUrl: payload.sourceUrl, fetchedAt: payload.fetchedAt, snapshot: Boolean(payload.snapshot), count: payload.rows.length })
      setMessage(`Building SGP4 models for ${nf(payload.rows.length)} satellites…`)
      worker.postMessage({ type: 'init', records: expandOmm(payload) })
    })()

    return () => {
      cancelled = true
      worker.terminate()
    }
  }, [])

  // compute loop: ask for a new frame whenever the worker is free
  useEffect(() => {
    if (status !== 'ready') return
    const timer = setInterval(() => {
      setClockNow(simTime())
      if (busyRef.current || !workerRef.current) return
      busyRef.current = true
      const { params: p, src: s, dst: d } = latest.current
      workerRef.current.postMessage({ type: 'compute', id: ++idRef.current, timeMs: simTime(), params: { ...p, candidatesPerSat: Math.max(10, p.terminalsPerSat * 2) }, src: s, dst: d })
    }, 200)
    return () => clearInterval(timer)
  }, [status])

  const globeData = useMemo(() => (result ? { positions: result.positions, validMask: result.validMask, edges: result.edges, routeNodes: result.route?.nodes ?? null } : null), [result])

  const beam = useMemo(() => {
    if (!result?.serving) return []
    const out: { x: number; y: number }[] = []
    for (let a = -90; a <= 90; a += 0.5) out.push({ x: a, y: Math.max(-40, 20 * Math.log10(Math.max(1e-6, arrayFactor(params.arrayElements, result.serving.offNadirDeg, a)))) })
    return out
  }, [result?.serving, params.arrayElements])

  const pickCity = (label: string, set: (p: GroundPoint) => void) => {
    const city = CITIES.find((c) => c.label === label)
    if (city) set(city)
  }
  const useMyLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setSrc({ label: 'My location', lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setMessage('Location permission was denied — pick a city instead.'),
      { enableHighAccuracy: false, timeout: 10_000 },
    )
  }

  const route = result?.route
  const ageHours = info ? hoursAgo(info.fetchedAt, Date.now()) : 0

  return (
    <section className="flex flex-col gap-4 lg:gap-6">
      {/* Header */}
      <Pop className="nb-card nb-title-panel nb-shadow relative grid gap-5 p-5 sm:p-7 md:grid-cols-[1fr_170px] md:items-center">
        <div className="space-y-3">
          <p className="nb-kicker text-[var(--nb-yellow)]">Live orbital data · Routing study</p>
          <h1 className="nb-display text-4xl sm:text-6xl lg:text-7xl"><BounceLetters text="Mesh network analyzer" delay={0.1} /></h1>
          <p className="nb-small max-w-2xl text-[var(--nb-paper)]">
            Real Starlink orbits propagated with SGP4, connected by line-of-sight laser links, routed for the lowest latency between two places on Earth,
            plus the Doppler and beam-steering a phone on the ground would see. Every number below is computed in your browser from the data.
          </p>
        </div>
        <figure className="relative hidden aspect-[3/2] overflow-hidden border-2 border-[var(--nb-paper)]/70 md:block">
          <Image src="/images/archive-satellite.png" alt="Archival photograph of an early communications satellite above Earth" fill loading="eager" sizes="170px" className="object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-[var(--nb-ink)]/85 px-2 py-1 font-mono text-[9px] tracking-widest text-[var(--nb-paper)]">ORBITAL SYSTEMS · PLATE 03</figcaption>
        </figure>
      </Pop>

      {/* Data provenance */}
      <Pop className={`nb-card ${info?.snapshot ? 'nb-yellow' : 'nb-paper'} p-4 text-sm`}>
        {status === 'error' ? (
          <p role="alert" className="font-bold">Error: {message}</p>
        ) : !info ? (
          <p className="font-semibold">{message}</p>
        ) : (
          <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-6">
            <span><b>Source:</b> <a className="underline underline-offset-2" href={info.sourceUrl} target="_blank" rel="noopener noreferrer">{info.source}</a></span>
            <span><b>Downloaded:</b> {utc(Date.parse(info.fetchedAt))} ({nf(ageHours, 1)} h ago)</span>
            {info.epochMin && <span><b>Element-set epochs:</b> {info.epochMin.slice(0, 16).replace('T', ' ')} → {info.epochMax?.slice(0, 16).replace('T', ' ')} UTC</span>}
            <span><b>Objects:</b> {nf(info.count)}</span>
            {info.snapshot && <span className="font-bold">Live download unavailable right now (CelesTrak allows one download per 2 h) — using the bundled snapshot of the same feed.</span>}
          </div>
        )}
      </Pop>

      {/* Controls */}
      <Pop className="nb-card nb-paper grid gap-4 p-4 lg:grid-cols-[1fr_auto]">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1">
            <span className="nb-kicker">From (handset / ground station)</span>
            <select className="nb-pill min-w-44 justify-start" value={CITIES.some((c) => c.label === src.label) ? src.label : ''} onChange={(e) => pickCity(e.target.value, setSrc)}>
              {!CITIES.some((c) => c.label === src.label) && <option value="">{src.label}</option>}
              {CITIES.map((c) => <option key={c.label}>{c.label}</option>)}
            </select>
          </label>
          <button type="button" className="nb-pill size-11 p-0" aria-label="Swap source and destination" onClick={() => { setSrc(dst); setDst(src) }}><ArrowLeftRight className="size-4" /></button>
          <label className="flex flex-col gap-1">
            <span className="nb-kicker">To</span>
            <select className="nb-pill min-w-44 justify-start" value={CITIES.some((c) => c.label === dst.label) ? dst.label : ''} onChange={(e) => pickCity(e.target.value, setDst)}>
              {!CITIES.some((c) => c.label === dst.label) && <option value="">{dst.label}</option>}
              {CITIES.map((c) => <option key={c.label}>{c.label}</option>)}
            </select>
          </label>
          <button type="button" className="nb-pill" onClick={useMyLocation}><LocateFixed className="size-4" /> Use my location</button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="nb-kicker tabular-nums" data-sim-clock>{clockNow ? utc(clockNow) : "—"}</span>
          <button type="button" className="nb-pill nb-yellow size-11 p-0" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { reanchor({ playing: !playing }); setPlaying(!playing) }}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
          {[1, 10, 60].map((s) => (
            <button key={s} type="button" aria-pressed={speed === s} className={`nb-pill min-h-11 px-3 ${speed === s ? 'nb-orange' : ''}`} onClick={() => { reanchor({ speed: s }); setSpeed(s) }}>×{s}</button>
          ))}
          <button type="button" className="nb-pill min-h-11 px-3" onClick={() => reanchor({ base: Date.now() })}><RotateCcw className="size-4" /> Now</button>
        </div>
      </Pop>

      {/* Globe + route */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr] lg:gap-6">
        <Pop className="nb-card nb-shadow relative h-[380px] sm:h-[480px] lg:h-[600px]">
          <Globe data={globeData} src={src} dst={dst} showLinks={showLinks} autoRotate={false} />
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1 text-xs font-bold text-[var(--nb-ink)]">
            <span className="flex items-center gap-2"><span className="inline-block size-2.5 rounded-full bg-[var(--nb-phosphor)] shadow-[0_0_8px_var(--nb-phosphor)]" />Satellite</span>
            <span className="flex items-center gap-2"><span className="inline-block h-0.5 w-4 bg-[var(--nb-phosphor)] opacity-50" />Laser link</span>
            <span className="flex items-center gap-2"><span className="inline-block h-1 w-4 bg-[var(--nb-amber)]" />Lowest-latency route</span>
            <span className="flex items-center gap-2"><span className="inline-block size-2.5 rounded-full bg-[var(--nb-amber)]" />{src.label} <span className="inline-block size-2.5 rounded-full bg-[var(--nb-info)]" />{dst.label}</span>
          </div>
          <label className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border-2 border-[var(--nb-ink)] bg-[var(--nb-paper)] px-3 py-1.5 text-xs font-bold">
            <input type="checkbox" checked={showLinks} onChange={(e) => setShowLinks(e.target.checked)} className="accent-[var(--nb-ink)]" /> Show all links
          </label>
          <span className="pointer-events-none absolute bottom-3 right-3 text-[11px] font-semibold text-[var(--nb-ink)] opacity-80">Drag to rotate · scroll to zoom</span>
          {status !== 'ready' && status !== 'error' && <div className="absolute inset-0 grid place-items-center bg-[var(--nb-paper)]/90 text-sm font-bold text-[var(--nb-ink)]">{message}</div>}
        </Pop>

        <Pop className="nb-card nb-paper flex flex-col p-4 lg:h-[600px]" delay={0.05}>
          <h2 className="nb-display text-2xl">{src.label} → {dst.label}</h2>
          {!result ? (
            <p className="mt-3 text-sm font-semibold">Computing first frame…</p>
          ) : !route ? (
            <p className="mt-3 text-sm font-semibold">
              No route at this instant. {result.srcVisible === 0 ? `No satellite is ≥ ${params.minElevationDeg}° above ${src.label}. ` : ''}
              {result.dstVisible === 0 ? `No satellite is ≥ ${params.minElevationDeg}° above ${dst.label}. ` : ''}
              {result.srcVisible && result.dstVisible ? 'The two ends are in different parts of the laser mesh — try a longer laser range or more terminals.' : ''}
            </p>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Stat label="Round trip (RTT)" value={`${nf(2 * route.oneWayMs, 1)} ms`} sub={`one-way ${nf(route.oneWayMs, 2)} ms`} tone="nb-orange" />
                <Stat label="Fibre lower bound" value={`${nf(2 * route.fiberOneWayMs, 1)} ms`} sub={`${nf(route.fiberKm)} km great-circle`} tone="nb-blue" />
                <Stat label="Path length" value={`${nf(route.pathKm)} km`} sub={`${route.hops.length} hops`} />
                <Stat label="vs fibre" value={`${route.oneWayMs < route.fiberOneWayMs ? '−' : '+'}${nf(Math.abs(2 * (route.oneWayMs - route.fiberOneWayMs)), 1)} ms`} sub={route.oneWayMs < route.fiberOneWayMs ? 'space path is faster' : 'fibre bound is faster'} />
              </div>
              <h3 className="nb-kicker mt-4">Hops</h3>
              <ol className="mt-1 max-h-64 min-h-0 flex-1 overflow-y-auto rounded-lg border-2 border-[var(--nb-ink)] text-xs lg:max-h-none">
                {route.hops.map((h, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 border-b border-black/10 px-2 py-1.5 last:border-0">
                    <span className="min-w-0 truncate"><b className="mr-1 inline-block w-6 text-right tabular-nums">{i + 1}</b><span className={`mr-1 rounded px-1 font-bold ${h.kind === 'isl' ? 'bg-[var(--nb-pink)]' : 'bg-[var(--nb-yellow)]'}`}>{h.kind === 'isl' ? 'laser' : h.kind}</span>{h.to}</span>
                    <span className="shrink-0 tabular-nums">{nf(h.km)} km · {nf(h.ms, 2)} ms</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </Pop>
      </div>

      {/* Mesh stats */}
      {result && (
        <Pop className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <Stat label="Satellites propagated" value={nf(result.valid)} sub={`of ${nf(result.total)} element sets`} tone="nb-yellow" />
          <Stat label="Laser links" value={nf(result.linkCount)} sub={`avg ${nf(result.avgDegree, 2)} per satellite`} tone="nb-pink" />
          <Stat label="Mean link length" value={`${nf(result.meanLinkKm)} km`} sub={`${nf((result.meanLinkKm / 299792.458) * 1000, 2)} ms of light time`} />
          <Stat label="Largest mesh" value={`${nf((100 * result.largestComponent) / Math.max(1, result.valid), 1)}%`} sub={`${nf(result.largestComponent)} satellites connected`} tone="nb-teal" />
          <Stat label={`Above ${src.label}`} value={nf(result.srcVisible)} sub={`≥ ${params.minElevationDeg}° elevation`} />
          <Stat label="Frame compute" value={`${nf(result.computeMs)} ms`} sub="in a Web Worker" tone="nb-blue" />
        </Pop>
      )}

      {/* Direct-to-cell */}
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Pop className="nb-card nb-paper p-4">
          <h2 className="nb-display text-2xl">Direct-to-cell: handset in {src.label}</h2>
          <p className="nb-small mt-1">Satellites a phone could reach right now (elevation ≥ {params.minElevationDeg}°), at a {nf(params.carrierMHz)} MHz carrier.</p>
          <div className="mt-3 overflow-x-auto rounded-lg border-2 border-[var(--nb-ink)]">
            <table className="w-full text-xs">
              <thead className="bg-[var(--nb-yellow)] text-left">
                <tr>{['Satellite', 'Elev °', 'Range km', 'Range rate km/s', 'Doppler kHz', 'Path loss dB', 'Off-nadir °'].map((h) => <th key={h} className="whitespace-nowrap px-2 py-1.5 font-extrabold">{h}</th>)}</tr>
              </thead>
              <tbody className="tabular-nums">
                {(result?.visible ?? []).map((v) => (
                  <tr key={v.index} className={`border-t border-black/10 ${result?.serving?.index === v.index ? 'bg-[var(--nb-pink)]/40 font-bold' : ''}`}>
                    <td className="whitespace-nowrap px-2 py-1">{v.name}</td>
                    <td className="px-2 py-1">{nf(v.elevationDeg, 1)}</td>
                    <td className="px-2 py-1">{nf(v.slantKm)}</td>
                    <td className="px-2 py-1">{nf(v.rangeRateKmS, 2)}</td>
                    <td className="px-2 py-1">{v.dopplerKHz > 0 ? '+' : ''}{nf(v.dopplerKHz, 2)}</td>
                    <td className="px-2 py-1">{nf(v.fsplDb, 1)}</td>
                    <td className="px-2 py-1">{nf(v.offNadirDeg, 1)}</td>
                  </tr>
                ))}
                {result && result.visible.length === 0 && <tr><td colSpan={7} className="px-2 py-3 text-center font-semibold">No satellite above {params.minElevationDeg}° right now.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs opacity-75">Highlighted row = serving satellite (first hop of the route). Showing the {Math.min(12, result?.srcVisible ?? 0)} highest of {result?.srcVisible ?? 0} visible{result?.serving && result.visible.length > 12 ? ', plus the serving satellite' : ''}.</p>
        </Pop>

        <Pop className="nb-card nb-paper p-4" delay={0.05}>
          {!result?.serving ? (
            <p className="text-sm font-semibold">No serving satellite yet.</p>
          ) : (
            <>
              <h2 className="nb-display text-2xl">Serving satellite: {result.serving.name}</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Stat label="Doppler now" value={`${result.serving.dopplerKHz > 0 ? '+' : ''}${nf(result.serving.dopplerKHz, 2)} kHz`} tone="nb-orange" />
                <Stat label="Doppler rate" value={`${nf(result.serving.dopplerRateHzS, 0)} Hz/s`} />
                <Stat label="Path loss" value={`${nf(result.serving.fsplDb, 1)} dB`} sub={`${nf(result.serving.slantKm)} km slant range`} />
                <Stat label="Elevation" value={`${nf(result.serving.elevationDeg, 1)}°`} />
                <Stat label="Beam steer (off-nadir)" value={`${nf(result.serving.offNadirDeg, 1)}°`} tone="nb-teal" />
                <Stat label={`Beamwidth, ${params.arrayElements}-el. array`} value={`${nf(result.serving.hpbwDeg, 2)}°`} sub="−3 dB, λ/2 spacing" />
              </div>
              <h3 className="nb-kicker mt-4">Doppler over this pass (±5 min)</h3>
              <p className="text-xs opacity-75">What a Doppler-compensation loop must track: the shift sweeps from + (approaching) to − (receding).</p>
              <LineChart
                ariaLabel={`Doppler shift of ${result.serving.name} versus time`}
                data={result.serving.curve.map((p) => ({ x: p.t, y: p.dopplerKHz }))}
                xLabel="seconds from now"
                yLabel="Doppler (kHz)"
                formatX={(v) => `${v > 0 ? '+' : ''}${v}`}
                zeroLine
                marker={{ x: 0, label: 'now' }}
                tooltip={(p, i) => <>t {p.x > 0 ? '+' : ''}{p.x} s<br /><b>{nf(p.y, 2)} kHz</b><br />elevation {nf(result.serving!.curve[i].elevationDeg, 1)}°</>}
              />
            </>
          )}
        </Pop>
      </div>

      {result?.serving && (
        <Pop className="nb-card nb-paper p-4">
          <h2 className="nb-display text-2xl">Phased-array beam pattern</h2>
          <p className="nb-small mt-1">
            A {params.arrayElements}-element uniform linear array (λ/2 spacing) electronically steered {nf(result.serving.offNadirDeg, 1)}° off nadir toward the handset in {src.label}.
            Main lobe −3 dB width: {nf(result.serving.hpbwDeg, 2)}°. Steering further off broadside widens the beam (≈ 1/cos θ).
          </p>
          <LineChart
            ariaLabel="Array factor in decibels versus angle from nadir"
            data={beam}
            height={240}
            xLabel="angle from nadir (°)"
            yLabel="array gain (dB)"
            formatX={(v) => `${v}°`}
            yDomain={[-40, 2]}
            marker={{ x: result.serving.offNadirDeg, label: 'steer' }}
            tooltip={(p) => <>{nf(p.x, 1)}°<br /><b>{nf(p.y, 1)} dB</b></>}
          />
        </Pop>
      )}

      {/* Parameters + methods */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr] lg:gap-6">
        <Pop className="nb-card nb-yellow p-4">
          <h2 className="nb-display flex items-center gap-2 text-2xl"><Sparkle className="size-5" fill="var(--nb-paper)" /> Assumptions (adjustable)</h2>
          <p className="nb-small mt-1">SpaceX does not publish its laser-link topology or routing, so these are explicit, tunable model inputs — not Starlink facts.</p>
          <div className="mt-4 space-y-4">
            <Slider label="Max laser range" value={params.maxRangeKm} min={500} max={8000} step={100} unit="km" onChange={(v) => setParams({ ...params, maxRangeKm: v })} note="Longest usable optical inter-satellite link." />
            <Slider label="Laser terminals per satellite" value={params.terminalsPerSat} min={2} max={8} step={1} unit="" onChange={(v) => setParams({ ...params, terminalsPerSat: v })} note="Maximum simultaneous links each satellite can hold." />
            <Slider label="Atmosphere clearance" value={params.grazingAltitudeKm} min={0} max={300} step={10} unit="km" onChange={(v) => setParams({ ...params, grazingAltitudeKm: v })} note="A laser beam must pass at least this high above the Earth." />
            <Slider label="Minimum elevation" value={params.minElevationDeg} min={10} max={60} step={1} unit="°" onChange={(v) => setParams({ ...params, minElevationDeg: v })} note="Lowest angle above the horizon for a ground ↔ satellite link." />
            <Slider label="Carrier frequency" value={params.carrierMHz} min={700} max={3500} step={10} unit="MHz" onChange={(v) => setParams({ ...params, carrierMHz: v })} note="Downlink carrier for Doppler and path loss (default in the PCS band)." />
            <Slider label="Array elements" value={params.arrayElements} min={4} max={64} step={1} unit="" onChange={(v) => setParams({ ...params, arrayElements: v })} note="Elements across the satellite's phased array (illustrative)." />
            <button type="button" className="nb-pill" onClick={() => setParams(DEFAULT_PARAMS)}><RotateCcw className="size-4" /> Reset defaults</button>
          </div>
        </Pop>

        <Pop className="nb-card nb-paper p-4 text-sm" delay={0.05}>
          <h2 className="nb-display text-2xl">Method</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li><b>Orbits.</b> Each satellite&apos;s published mean elements (OMM) are propagated to the shown instant with SGP4 (satellite.js), then rotated from TEME to Earth-fixed coordinates with GMST. Objects below {MIN_ALTITUDE_KM} km or above {nf(MAX_ALTITUDE_KM)} km are dropped as re-entering or not part of the mesh.</li>
            <li><b>Laser mesh.</b> Each satellite proposes links to its nearest neighbours within the laser range whose straight line clears the Earth (WGS84 equatorial radius) plus the atmosphere clearance. Proposals are accepted shortest-first while both satellites still have a free terminal.</li>
            <li><b>Ground access.</b> A ground point connects to every satellite at or above the minimum elevation, measured against the WGS84 ellipsoid normal.</li>
            <li><b>Routing.</b> Dijkstra&apos;s algorithm finds the path with the least total distance; latency = distance ÷ c (vacuum speed of light for laser and radio links). Queuing, processing and switching delays are not included.</li>
            <li><b>Fibre baseline.</b> Great-circle distance × {FIBER_GROUP_INDEX} (group index of single-mode fibre) ÷ c — a best case; real cable routes are longer.</li>
            <li><b>Direct-to-cell RF.</b> Doppler Δf = −f · ṙ / c with ṙ the range rate from the satellite&apos;s Earth-relative velocity; path loss = 20·log₁₀(4π d f / c); steering angle = angle between nadir and the handset; beam pattern = array factor of an N-element λ/2 linear array.</li>
          </ol>
          <p className="mt-3 text-xs opacity-75">Verified offline: SGP4 position of the ISS matched an independent live tracker within 0.09 km; elevation and Doppler match satellite.js to &lt; 10⁻⁸ ° and &lt; 0.001 Hz; the fast link builder reproduces a brute-force search link-for-link.</p>
        </Pop>
      </div>
    </section>
  )
}
