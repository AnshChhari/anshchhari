'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { EegTraces, type TraceFrame } from '@/components/brain/eeg-traces'
import { decodeRecording, type EegIndex, type EegRecording } from '@/lib/eeg-analysis'

const RECORDING_ID = 'S001R02' // eyes closed, resting — the alpha-rich baseline
const WINDOW_SEC = 8
const TRACE_HEIGHT = 380

/**
 * Plays back a real PhysioNet recording (PhysioNet EEGMMIDB, subject S001)
 * through the same trace renderer used by /brain. The .bin files are the
 * actual filtered recordings; nothing here is synthesised.
 */
export function RealEegSnapshot() {
  const hostRef = useRef<HTMLDivElement>(null)
  const visibleRef = useRef(false)
  const anchorRef = useRef(0)
  const [armed, setArmed] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [names, setNames] = useState<string[]>([])
  const [recording, setRecording] = useState<EegRecording | null>(null)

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
    let cancelled = false
    setStatus('loading')
    ;(async () => {
      try {
        const index: EegIndex = await (await fetch('/data/eeg/index.json')).json()
        const meta = index.recordings.find((item) => item.id === RECORDING_ID) ?? index.recordings[0]
        const response = await fetch(meta.file)
        if (!response.ok) throw new Error(meta.file)
        const decoded = decodeRecording(meta, await response.arrayBuffer(), index.channels.length, index.scaleMicrovolts)
        if (cancelled) return
        anchorRef.current = performance.now()
        setNames(index.channels)
        setRecording(decoded)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('error')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [armed])

  const getFrame = useCallback((): TraceFrame | null => {
    if (!recording) return null
    const { fs, seconds } = recording.meta
    const span = Math.max(0.001, seconds - WINDOW_SEC)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = reduce ? 12 : ((performance.now() - anchorRef.current) / 1000) % span
    const from = Math.floor(start * fs)
    const to = from + Math.round(WINDOW_SEC * fs)
    return {
      channels: recording.channels.map((channel) => channel.subarray(from, to)),
      fs,
      windowStart: start,
    }
  }, [recording])

  return (
    <div ref={hostRef} className="relative w-full overflow-hidden bg-[var(--nb-deep)]">
      {recording ? (
        <EegTraces
          names={names}
          getFrame={getFrame}
          windowSec={WINDOW_SEC}
          height={TRACE_HEIGHT}
          className="rounded-none border-0"
          ariaLabel="Eight-channel EEG traces scrolling in real time from the PhysioNet eyes-closed resting recording."
        />
      ) : (
        <div className="grid h-[380px] w-full place-items-center bg-[var(--nb-deep)] font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--nb-muted)]">
          {status === 'error' ? 'Recording unavailable' : status === 'idle' ? 'Standby' : 'Decoding recording…'}
        </div>
      )}
    </div>
  )
}
