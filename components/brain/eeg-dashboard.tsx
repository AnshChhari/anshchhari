'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { BounceLetters, Pop } from '@/components/brutal/ui'
import { BarChart, LineChart, SERIES, StripPlot } from '@/components/charts/charts'
import { EegTraces, type TraceFrame } from './eeg-traces'
import { EEG_BANDS } from '@/lib/dsp.ts'
import {
  alphaPower, bandPowers, binomialPValue, decodeRecording, decodeTrials, MU_BAND, TRIAL_WINDOW,
  type EegIndex, type EegRecording, type TrialResult,
} from '@/lib/eeg-analysis.ts'

const WINDOW_SEC = 8
const ANALYSIS_SEC = 4
const EVENT_STYLE: Record<string, { label: string; color: string }> = {
  T1: { label: 'LEFT fist', color: 'rgba(217, 98, 15, 0.16)' },
  T2: { label: 'RIGHT fist', color: 'rgba(47, 95, 196, 0.16)' },
}

const nf = (v: number, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

function Stat({ label, value, sub, tone = 'nb-paper' }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className={`nb-card ${tone} p-3`}>
      <p className="nb-kicker text-[11px]">{label}</p>
      <p className="nb-display mt-1 text-2xl leading-none">{value}</p>
      {sub && <p className="mt-1 text-xs font-semibold opacity-80">{sub}</p>}
    </div>
  )
}

/** Band-power bars + spectrum for one window of one channel. */
function LiveAnalysis({ samples, fs, channel, note }: { samples: ArrayLike<number> | null; fs: number; channel: string; note: string }) {
  const result = useMemo(() => (samples && samples.length >= 256 ? bandPowers(samples, fs) : null), [samples, fs])
  if (!result) return <p className="text-sm font-semibold">Collecting signal…</p>
  const spectrum: { x: number; y: number }[] = []
  for (let k = 0; k < result.freqs.length; k++) if (result.freqs[k] >= 1 && result.freqs[k] <= 40) spectrum.push({ x: result.freqs[k], y: 10 * Math.log10(Math.max(1e-6, result.psd[k])) })
  const dominant = EEG_BANDS[result.relative.indexOf(Math.max(...result.relative))]
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <h3 className="nb-kicker">Relative band power · {channel}</h3>
        <p className="text-xs opacity-75">{note} Dominant: <b>{dominant.label}</b>.</p>
        <BarChart
          ariaLabel={`Relative EEG band power at ${channel}`}
          groups={EEG_BANDS.map((b, i) => ({ label: `${b.label} ${b.lo}–${b.hi}`, values: [100 * result.relative[i]] }))}
          series={[{ name: channel, color: SERIES[0] }]}
          yLabel="% of 1–40 Hz power"
          formatY={(v) => `${nf(v)}%`}
          height={230}
        />
      </div>
      <div>
        <h3 className="nb-kicker">Power spectrum · {channel}</h3>
        <p className="text-xs opacity-75">Welch PSD, Hann window, 1.6 s segments, 50 % overlap.</p>
        <LineChart
          ariaLabel={`Power spectral density at ${channel}`}
          data={spectrum}
          xLabel="frequency (Hz)"
          yLabel="dB (µV²/Hz)"
          formatX={(v) => `${v}`}
          height={230}
          tooltip={(p) => <>{nf(p.x, 2)} Hz<br /><b>{nf(p.y, 1)} dB</b></>}
        />
      </div>
    </div>
  )
}

/* ───────────────────────── Real recordings ───────────────────────── */

function RealMode({ index, recordings }: { index: EegIndex; recordings: EegRecording[] }) {
  const [recId, setRecId] = useState(recordings[1].meta.id) // start on eyes-closed: alpha is easy to see
  const rec = recordings.find((r) => r.meta.id === recId)!
  const [channel, setChannel] = useState('O1')
  const [playing, setPlaying] = useState(true)
  const [t, setT] = useState(0)
  const tRef = useRef(0)
  const playingRef = useRef(true)
  playingRef.current = playing

  useEffect(() => {
    tRef.current = 0
    setT(0)
    setChannel(rec.meta.task === 'motor' ? 'C3' : 'O1')
  }, [recId, rec.meta.task])

  // advance playback in real time
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let lastUi = 0
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      if (playingRef.current) tRef.current = (tRef.current + dt) % rec.meta.seconds
      if (now - lastUi > 250) {
        lastUi = now
        setT(tRef.current)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [rec.meta.seconds])

  const fs = rec.meta.fs
  const getFrame = useCallback((): TraceFrame => {
    const end = Math.max(WINDOW_SEC, tRef.current)
    const start = end - WINDOW_SEC
    const a = Math.round(start * fs)
    const b = Math.round(end * fs)
    return {
      channels: rec.channels.map((c) => c.subarray(a, b)),
      fs,
      windowStart: start,
      events: rec.meta.annotations.filter((e) => EVENT_STYLE[e.label]).map((e) => ({ start: e.onset, end: e.onset + e.duration, ...EVENT_STYLE[e.label] })),
    }
  }, [rec, fs])

  const chIndex = index.channels.indexOf(channel)
  const analysisEnd = Math.max(ANALYSIS_SEC, t)
  const analysisSamples = useMemo(
    () => rec.channels[chIndex].subarray(Math.round((analysisEnd - ANALYSIS_SEC) * fs), Math.round(analysisEnd * fs)),
    // re-slice four times a second as t advances
    [rec, chIndex, Math.floor(analysisEnd * 4), fs], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const currentEvent = rec.meta.annotations.find((e) => t >= e.onset && t < e.onset + e.duration)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="nb-kicker">Recording (subject S001)</span>
          <select className="nb-pill min-w-72 justify-start" value={recId} onChange={(e) => setRecId(e.target.value)}>
            {recordings.map((r) => <option key={r.meta.id} value={r.meta.id}>Run {r.meta.run}: {r.meta.title}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="nb-kicker">Analyse channel</span>
          <select className="nb-pill min-w-28 justify-start" value={channel} onChange={(e) => setChannel(e.target.value)}>
            {index.channels.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <button type="button" className="nb-pill nb-yellow size-11 p-0" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
        <label className="flex min-w-48 flex-1 flex-col gap-1">
          <span className="nb-kicker tabular-nums">{nf(t, 1)} s / {nf(rec.meta.seconds)} s</span>
          <input type="range" min={0} max={rec.meta.seconds} step={0.1} value={t} onChange={(e) => { tRef.current = Number(e.target.value); setT(tRef.current) }} className="accent-[var(--nb-ink)]" aria-label="Playback position" />
        </label>
        <span className={`nb-pill min-h-0 py-1.5 ${currentEvent?.label === 'T1' ? 'nb-orange' : currentEvent?.label === 'T2' ? 'nb-blue' : ''}`}>
          {currentEvent?.label === 'T1' ? 'Cue: open/close LEFT fist' : currentEvent?.label === 'T2' ? 'Cue: open/close RIGHT fist' : rec.meta.task === 'motor' ? 'Rest (T0)' : rec.meta.title}
        </span>
      </div>
      <EegTraces names={index.channels} getFrame={getFrame} windowSec={WINDOW_SEC} ariaLabel={`Eight-channel EEG, ${rec.meta.title}`} />
      <LiveAnalysis samples={analysisSamples} fs={fs} channel={channel} note={`Last ${ANALYSIS_SEC} s of the recording.`} />
    </div>
  )
}

/* ───────────────────────── Findings computed from the full data ───────────────────────── */

function Findings({ index, recordings }: { index: EegIndex; recordings: EegRecording[] }) {
  const open = recordings.find((r) => r.meta.task === 'baseline-open')!
  const closed = recordings.find((r) => r.meta.task === 'baseline-closed')!
  const alphaChannels = ['O1', 'O2', 'Pz', 'Cz', 'Fz']
  const alpha = useMemo(() => alphaChannels.map((c) => {
    const i = index.channels.indexOf(c)
    return { label: c, values: [alphaPower(open, i), alphaPower(closed, i)] }
  }), [index, open, closed]) // eslint-disable-line react-hooks/exhaustive-deps
  const o1 = alpha[0]
  const trials: TrialResult[] = useMemo(() => decodeTrials(recordings, index.channels), [recordings, index])
  const correct = trials.filter((x) => x.correct).length
  const p = binomialPValue(correct, trials.length)
  const runs = [...new Set(trials.map((x) => x.run))]

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      <Pop className="nb-card nb-paper p-4">
        <h2 className="nb-display text-2xl">Close your eyes → alpha surges</h2>
        <p className="nb-small mt-1">
          Alpha power (8–13 Hz) over each full 61 s resting run. With eyes closed the visual cortex idles and alpha grows — strongest over the back of the head (O1/O2), as first described by Hans Berger.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label="O1 alpha, eyes closed ÷ open" value={`×${nf(o1.values[1] / o1.values[0], 1)}`} tone="nb-orange" />
          <Stat label="Fz alpha, eyes closed ÷ open" value={`×${nf(alpha[4].values[1] / alpha[4].values[0], 1)}`} sub="frontal: much weaker effect" />
        </div>
        <div className="mt-3">
          <BarChart
            ariaLabel="Alpha power per channel, eyes open versus eyes closed"
            groups={alpha}
            series={[{ name: 'Eyes open (run 1)', color: SERIES[0] }, { name: 'Eyes closed (run 2)', color: SERIES[1] }]}
            yLabel="alpha power (µV²)"
            formatY={(v) => nf(v)}
          />
        </div>
        <details className="mt-2 text-xs">
          <summary className="cursor-pointer font-bold">Table view</summary>
          <table className="mt-1 w-full tabular-nums">
            <thead><tr className="text-left"><th>Channel</th><th>Eyes open µV²</th><th>Eyes closed µV²</th><th>Ratio</th></tr></thead>
            <tbody>{alpha.map((a) => <tr key={a.label}><td>{a.label}</td><td>{nf(a.values[0], 1)}</td><td>{nf(a.values[1], 1)}</td><td>×{nf(a.values[1] / a.values[0], 2)}</td></tr>)}</tbody>
          </table>
        </details>
      </Pop>

      <Pop className="nb-card nb-paper p-4" delay={0.05}>
        <h2 className="nb-display text-2xl">Mini BCI: decode left vs right</h2>
        <p className="nb-small mt-1">
          Moving a hand suppresses the mu rhythm ({MU_BAND.lo}–{MU_BAND.hi} Hz) over the opposite motor cortex. For each cue, mu power {TRIAL_WINDOW.start}–{TRIAL_WINDOW.end} s after onset is compared with the rest period just before it, at C3 (left hemisphere) and C4 (right).
          If C4 drops more → predict <b>left</b>; if C3 drops more → <b>right</b>. No training, no tuned parameters.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat label="Accuracy" value={`${nf((100 * correct) / trials.length, 1)}%`} sub={`${correct} / ${trials.length} trials`} tone="nb-teal" />
          <Stat label="Chance level" value="50%" sub={`p = ${p < 0.001 ? p.toExponential(1) : nf(p, 3)} (binomial)`} />
          <Stat label="Per run" value={runs.map((r) => `${trials.filter((x) => x.run === r && x.correct).length}/${trials.filter((x) => x.run === r).length}`).join(' · ')} sub={`runs ${runs.join(', ')}`} />
        </div>
        <div className="mt-3">
          <StripPlot
            ariaLabel="Lateralisation index for each trial, grouped by the actual hand"
            items={trials.map((x) => ({ value: x.lateralisation, series: x.truth === 'left' ? 0 : 1, label: `Run ${x.run}, cue at ${nf(x.onset, 1)} s · actual ${x.truth.toUpperCase()} · predicted ${x.predicted.toUpperCase()} · index ${nf(x.lateralisation, 3)}` }))}
            series={[{ name: 'Left fist', color: SERIES[0] }, { name: 'Right fist', color: SERIES[1] }]}
            xLabel="lateralisation index: ERD(C4) − ERD(C3), natural log"
            formatX={(v) => nf(v, 1)}
            threshold={{ value: 0, left: 'predicts LEFT', right: 'predicts RIGHT' }}
          />
        </div>
        <p className="mt-2 text-xs opacity-75">Each dot is one real movement. Left-fist dots sitting left of the line and right-fist dots right of it are correct decodes.</p>
      </Pop>
    </div>
  )
}

/* ───────────────────────── Simulated mode ───────────────────────── */

const SIM_FS = 160
const SIM_BUFFER = SIM_FS * 10

function SimulatedMode({ channels }: { channels: string[] }) {
  const buffers = useRef(channels.map(() => new Float64Array(SIM_BUFFER)))
  const written = useRef(0)
  const activity = useRef(0) // 0 = idle, 1 = very active
  const [eyesClosed, setEyesClosed] = useState(false)
  const eyesRef = useRef(false)
  eyesRef.current = eyesClosed
  const [snapshot, setSnapshot] = useState<Float64Array | null>(null)
  const [level, setLevel] = useState(0)
  const [channel, setChannel] = useState('O1')
  const chRef = useRef(channel)
  chRef.current = channel

  useEffect(() => {
    const bump = (amount: number) => () => { activity.current = Math.min(1, activity.current + amount) }
    const onMove = bump(0.015)
    const onKey = bump(0.12)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onMove, { passive: true })

    // independent oscillator phases and a slow noise state per channel
    const phase = channels.map(() => ({ theta: Math.random() * 6.28, alpha: Math.random() * 6.28, beta: Math.random() * 6.28, slow: 0 }))
    const occipital = channels.map((c) => (c === 'O1' || c === 'O2' ? 1 : c === 'Pz' ? 0.6 : 0.3))
    const motor = channels.map((c) => (c === 'C3' || c === 'C4' || c === 'Cz' ? 1 : 0.7))
    let carry = 0
    let last = performance.now()
    let lastUi = 0
    let raf = 0
    const gauss = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random())
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      activity.current *= Math.exp(-dt / 2.5) // decays back to idle over a few seconds
      carry += dt * SIM_FS
      const count = Math.floor(carry)
      carry -= count
      const act = activity.current
      for (let s = 0; s < count; s++) {
        const idx = written.current % SIM_BUFFER
        channels.forEach((_, c) => {
          const ph = phase[c]
          ph.theta += (2 * Math.PI * 6) / SIM_FS
          ph.alpha += (2 * Math.PI * (10 + 0.3 * Math.sin(now / 3000))) / SIM_FS
          ph.beta += (2 * Math.PI * 21) / SIM_FS
          ph.slow = 0.97 * ph.slow + 1.0 * gauss() // low-frequency (1/f-like) background
          const alphaAmp = occipital[c] * (eyesRef.current ? 34 : 9) * (1 - 0.7 * act) + 4
          const betaAmp = motor[c] * (3 + 15 * act)
          buffers.current[c][idx] = alphaAmp * Math.sin(ph.alpha) + betaAmp * Math.sin(ph.beta) + 5 * Math.sin(ph.theta) + ph.slow + 3 * gauss()
        })
        written.current++
      }
      if (now - lastUi > 250 && written.current >= SIM_FS * 4) {
        lastUi = now
        const c = channels.indexOf(chRef.current)
        const win = new Float64Array(SIM_FS * 4)
        for (let i = 0; i < win.length; i++) win[i] = buffers.current[c][(written.current - win.length + i) % SIM_BUFFER]
        setSnapshot(win)
        setLevel(activity.current)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onMove)
    }
  }, [channels])

  const getFrame = useCallback((): TraceFrame | null => {
    const total = written.current
    const n = SIM_FS * WINDOW_SEC
    if (total < 2) return null
    const out = buffers.current.map((buf) => {
      const w = new Float64Array(n)
      for (let i = 0; i < n; i++) {
        const k = total - n + i
        w[i] = k < 0 ? 0 : buf[k % SIM_BUFFER]
      }
      return w
    })
    return { channels: out, fs: SIM_FS, windowStart: Math.max(0, total / SIM_FS - WINDOW_SEC) }
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div role="note" className="nb-card nb-yellow p-3 text-sm font-bold">
        SIMULATED — this is a synthetic signal generated in your browser, not brain data. It exists to show how the same analysis reacts: move the mouse or type to raise “beta”; sit still or “close eyes” to raise “alpha”.
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" aria-pressed={eyesClosed} className={`nb-pill ${eyesClosed ? 'nb-blue' : ''}`} onClick={() => setEyesClosed(!eyesClosed)}>{eyesClosed ? 'Eyes: closed' : 'Eyes: open'}</button>
        <label className="flex items-center gap-2">
          <span className="nb-kicker">Analyse channel</span>
          <select className="nb-pill min-w-28 justify-start" value={channel} onChange={(e) => setChannel(e.target.value)}>{channels.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <div className="flex min-w-48 flex-1 items-center gap-2">
          <span className="nb-kicker">Your activity</span>
          <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-[var(--nb-ink)] bg-[var(--nb-paper)]" role="meter" aria-valuenow={Math.round(level * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Simulated activity level">
            <div className="h-full bg-[var(--nb-orange)] transition-[width] duration-200" style={{ width: `${level * 100}%` }} />
          </div>
        </div>
      </div>
      <EegTraces names={channels} getFrame={getFrame} windowSec={WINDOW_SEC} ariaLabel="Simulated eight-channel EEG" />
      <LiveAnalysis samples={snapshot} fs={SIM_FS} channel={`${channel} (simulated)`} note="Last 4 s of the synthetic signal." />
    </div>
  )
}

/* ───────────────────────── Page component ───────────────────────── */

export function EegDashboard() {
  const [data, setData] = useState<{ index: EegIndex; recordings: EegRecording[] } | null>(null)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'real' | 'sim'>('real')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const index: EegIndex = await (await fetch('/data/eeg/index.json')).json()
        const recordings = await Promise.all(
          index.recordings.map(async (meta) => {
            const response = await fetch(meta.file)
            if (!response.ok) throw new Error(`Could not load ${meta.id}`)
            return decodeRecording(meta, await response.arrayBuffer(), index.channels.length, index.scaleMicrovolts)
          }),
        )
        if (!cancelled) setData({ index, recordings })
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load EEG data')
      }
    })()
    return () => { cancelled = true }
  }, [])

  return (
    <section className="flex flex-col gap-4 lg:gap-6">
      <Pop className="nb-card nb-title-panel nb-shadow relative grid gap-5 p-5 sm:p-7 md:grid-cols-[1fr_150px] md:items-center">
        <div className="space-y-3">
          <p className="nb-kicker text-[var(--nb-yellow)]">Neurology · BCI · Real recordings</p>
          <h1 className="nb-display text-4xl sm:text-6xl lg:text-7xl"><BounceLetters text="Brain signal lab" delay={0.1} /></h1>
          <p className="nb-small max-w-2xl text-[var(--nb-paper)]">
            Real scalp EEG from a public brain–computer-interface dataset, played back and analysed live in your browser: brainwave bands, the eyes-closed alpha effect,
            and a tiny decoder that reads left- vs right-hand movement from motor-cortex rhythms.
          </p>
        </div>
        <figure className="relative hidden aspect-[4/5] overflow-hidden border-2 border-[var(--nb-paper)]/70 md:block">
          <Image src="/images/archive-brain-plate.png" alt="Archival anatomical engraving of the brain with a printed EEG waveform" fill loading="eager" sizes="150px" className="object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-[var(--nb-ink)]/85 px-2 py-1 font-mono text-[9px] tracking-widest text-[var(--nb-paper)]">PLATE 02 · NEUROLOGY</figcaption>
        </figure>
      </Pop>

      <div role="tablist" aria-label="Data source" className="flex flex-wrap gap-2">
        <button role="tab" aria-selected={mode === 'real'} type="button" className={`nb-pill ${mode === 'real' ? 'nb-orange' : ''}`} onClick={() => setMode('real')}>Real EEG (PhysioNet)</button>
        <button role="tab" aria-selected={mode === 'sim'} type="button" className={`nb-pill ${mode === 'sim' ? 'nb-yellow' : ''}`} onClick={() => setMode('sim')}>Simulated (interactive)</button>
      </div>

      <Pop className="nb-card nb-paper p-4">
        {error ? (
          <p role="alert" className="font-bold">Error: {error}</p>
        ) : !data ? (
          <p className="font-semibold">Loading recordings…</p>
        ) : mode === 'real' ? (
          <RealMode index={data.index} recordings={data.recordings} />
        ) : (
          <SimulatedMode channels={data.index.channels} />
        )}
      </Pop>

      {data && <Findings index={data.index} recordings={data.recordings} />}

      {data && (
        <Pop className="nb-card nb-paper p-4 text-sm">
          <h2 className="nb-display text-2xl">Data &amp; method</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><b>Data:</b> <a className="underline underline-offset-2" href={data.index.sourceUrl} target="_blank" rel="noopener noreferrer">{data.index.source}</a> — 64-channel EEG at 160 Hz; 8 channels shown ({data.index.channels.join(', ')}). License: {data.index.license}.</li>
            <li><b>Runs:</b> {data.recordings.map((r) => `run ${r.meta.run} (${r.meta.title.toLowerCase()})`).join('; ')}. Cue labels T0 = rest, T1 = left fist, T2 = right fist come from the dataset&apos;s own annotations.</li>
            <li><b>Processing:</b> {data.index.processing} Band power from a Welch periodogram; bands {EEG_BANDS.map((b) => `${b.label.toLowerCase()} ${b.lo}–${b.hi} Hz`).join(', ')}.</li>
            <li><b>Cite:</b> {data.index.citations.join(' ')}</li>
          </ul>
        </Pop>
      )}
    </section>
  )
}
