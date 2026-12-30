'use client'

import { useEffect, useRef } from 'react'

export type TraceFrame = {
  channels: ArrayLike<number>[] // samples in the visible window, µV
  fs: number
  windowStart: number // seconds (absolute), used for the time axis
  events?: { start: number; end: number; label: string; color: string }[] // absolute seconds
}

/**
 * Scrolling multi-channel EEG plot on a canvas, redrawn every animation frame from getFrame().
 * Fixed vertical scale so amplitudes are comparable between channels and recordings.
 */
export function EegTraces({ names, getFrame, windowSec, microvoltsPerRow = 100, height = 360, ariaLabel, className = '' }: {
  names: string[]
  getFrame: () => TraceFrame | null
  windowSec: number
  microvoltsPerRow?: number // ± this many µV fills half a row
  height?: number
  ariaLabel: string
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef(getFrame)
  frameRef.current = getFrame

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let raf = 0
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Follow the console theme: near-black phosphor scope at night, printed paper log by day.
      const dark = document.documentElement.classList.contains('dark')
      const bg = dark ? '#08100c' : '#f6f3e6'
      const ink = dark ? '#d6e5d0' : '#10160f'
      const grid = dark ? 'rgba(214, 229, 208, 0.10)' : 'rgba(16, 22, 15, 0.10)'
      const muted = dark ? '#86a08f' : '#4d5a4f'
      const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      const frame = frameRef.current()
      const left = 46
      const bottom = 22
      const plotW = w - left - 8
      const rowH = (h - bottom - 4) / names.length
      const x = (sec: number) => left + (sec / windowSec) * plotW

      if (frame) {
        // event shading
        for (const ev of frame.events ?? []) {
          const a = Math.max(0, ev.start - frame.windowStart)
          const b = Math.min(windowSec, ev.end - frame.windowStart)
          if (b <= a) continue
          ctx.fillStyle = ev.color
          ctx.fillRect(x(a), 0, x(b) - x(a), h - bottom)
          ctx.fillStyle = ink
          ctx.font = `700 11px ${mono}`
          ctx.fillText(ev.label, x(a) + 4, 12)
        }
        // time grid: one line per second
        ctx.strokeStyle = grid
        ctx.lineWidth = 1
        ctx.fillStyle = muted
        ctx.font = `11px ${mono}`
        const firstSecond = Math.ceil(frame.windowStart)
        for (let s = firstSecond; s <= frame.windowStart + windowSec; s++) {
          const px = x(s - frame.windowStart)
          ctx.beginPath()
          ctx.moveTo(px, 0)
          ctx.lineTo(px, h - bottom)
          ctx.stroke()
          ctx.fillText(`${s}s`, px - 8, h - 6)
        }
        // traces
        ctx.lineWidth = 1.25
        ctx.strokeStyle = ink
        frame.channels.forEach((data, c) => {
          const mid = 4 + rowH * c + rowH / 2
          const scale = rowH / 2 / microvoltsPerRow
          ctx.beginPath()
          const n = data.length
          const step = Math.max(1, Math.floor(n / (plotW * 1.5)))
          for (let i = 0; i < n; i += step) {
            const px = left + (i / (frame.fs * windowSec)) * plotW
            const py = mid - Math.max(-microvoltsPerRow * 1.6, Math.min(microvoltsPerRow * 1.6, data[i])) * scale
            if (i === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.stroke()
        })
      }
      // channel labels
      ctx.fillStyle = ink
      ctx.font = `600 12px ${mono}`
      names.forEach((name, c) => ctx.fillText(name, 6, 4 + rowH * c + rowH / 2 + 4))
      // scale bar
      const barH = rowH / 2
      ctx.strokeStyle = ink
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(w - 12, h - bottom - 6)
      ctx.lineTo(w - 12, h - bottom - 6 - barH)
      ctx.stroke()
      ctx.font = `600 10px ${mono}`
      ctx.fillText(`${microvoltsPerRow} µV`, w - 58, h - bottom - 8 - barH / 2)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [names, windowSec, microvoltsPerRow])

  return <canvas ref={canvasRef} role="img" aria-label={ariaLabel} className={`block w-full rounded-sm border border-[var(--nb-edge)] ${className}`} style={{ height }} />
}
