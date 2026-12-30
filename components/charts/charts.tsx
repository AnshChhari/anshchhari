'use client'

// Small hand-rolled SVG charts. Colours resolve from the console theme tokens so they read on both
// the night-watch surface and the daylight paper log.

import { useEffect, useRef, useState } from 'react'

export const SERIES = ['var(--series-1)', 'var(--series-2)'] as const
const INK = 'var(--nb-ink)'
const GRID = 'var(--nb-chart-grid)'
const MUTED = 'var(--nb-muted)'

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

function niceTicks(min: number, max: number, count = 5) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return []
  if (min === max) return [min]
  const span = max - min
  const step0 = span / count
  const mag = 10 ** Math.floor(Math.log10(step0))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? 10 * mag
  const ticks: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) ticks.push(Math.abs(v) < step * 1e-9 ? 0 : v)
  return ticks
}

const fmt = (v: number) => (Math.abs(v) >= 1000 ? v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : String(Number(v.toFixed(2))))

function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
  const left = Math.min(Math.max(x + 12, 4), width - 170)
  return (
    <div className="pointer-events-none absolute z-10 w-[160px] rounded-lg border-[2px] border-[var(--nb-ink)] bg-[var(--nb-paper)] px-2.5 py-1.5 text-xs font-semibold shadow-[3px_3px_0_var(--nb-shadow)]" style={{ left, top: Math.max(0, y - 10) }}>
      {children}
    </div>
  )
}

/* ───────── Line chart (single series, crosshair + tooltip) ───────── */

export function LineChart({
  data, height = 220, xLabel, yLabel, formatX = fmt, formatY = fmt, tooltip, marker, zeroLine = false, yDomain, ariaLabel,
}: {
  data: { x: number; y: number }[]
  height?: number
  xLabel: string
  yLabel: string
  formatX?: (v: number) => string
  formatY?: (v: number) => string
  tooltip?: (point: { x: number; y: number }, index: number) => React.ReactNode
  marker?: { x: number; label: string }
  zeroLine?: boolean
  yDomain?: [number, number]
  ariaLabel: string
}) {
  const { ref, width } = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const pad = { l: 52, r: 14, t: 12, b: 38 }
  const w = Math.max(0, width - pad.l - pad.r)
  const h = height - pad.t - pad.b
  const points = data.filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y))
  const xs = points.map((d) => d.x)
  const ys = points.map((d) => d.y)
  const xMin = Math.min(...xs), xMax = Math.max(...xs)
  const [yMin, yMax] = yDomain ?? (() => { const lo = Math.min(...ys, zeroLine ? 0 : Infinity), hi = Math.max(...ys, zeroLine ? 0 : -Infinity); const m = (hi - lo) * 0.08 || 1; return [lo - m, hi + m] })()
  const sx = (v: number) => pad.l + ((v - xMin) / (xMax - xMin || 1)) * w
  const sy = (v: number) => pad.t + (1 - (v - yMin) / (yMax - yMin || 1)) * h
  const path = points.map((d, i) => `${i ? 'L' : 'M'}${sx(d.x).toFixed(1)},${sy(Math.min(yMax, Math.max(yMin, d.y))).toFixed(1)}`).join('')

  function onMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!points.length) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = xMin + ((event.clientX - rect.left - pad.l) / (w || 1)) * (xMax - xMin)
    let best = 0
    points.forEach((d, i) => { if (Math.abs(d.x - x) < Math.abs(points[best].x - x)) best = i })
    setHover(best)
  }

  const hp = hover !== null ? points[hover] : null
  return (
    <div ref={ref} className="relative w-full">
      {width > 0 && points.length > 1 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="touch-none select-none">
          {niceTicks(yMin, yMax, 4).map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + w} y1={sy(t)} y2={sy(t)} stroke={t === 0 && zeroLine ? 'var(--nb-line)' : GRID} strokeWidth={1} />
              <text x={pad.l - 6} y={sy(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={MUTED} style={{ fontVariantNumeric: 'tabular-nums' }}>{formatY(t)}</text>
            </g>
          ))}
          {niceTicks(xMin, xMax, Math.max(2, Math.floor(w / 80))).map((t) => (
            <text key={t} x={sx(t)} y={pad.t + h + 16} textAnchor="middle" fontSize={11} fill={MUTED} style={{ fontVariantNumeric: 'tabular-nums' }}>{formatX(t)}</text>
          ))}
          <text x={pad.l + w / 2} y={height - 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>{xLabel}</text>
          <text transform={`translate(12 ${pad.t + h / 2}) rotate(-90)`} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>{yLabel}</text>
          {marker && marker.x >= xMin && marker.x <= xMax && (
            <g>
              <line x1={sx(marker.x)} x2={sx(marker.x)} y1={pad.t} y2={pad.t + h} stroke={INK} strokeWidth={1} />
              <text x={sx(marker.x) + 4} y={pad.t + 10} fontSize={11} fontWeight={700} fill={INK}>{marker.label}</text>
            </g>
          )}
          <path d={path} fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {hp && (
            <g>
              <line x1={sx(hp.x)} x2={sx(hp.x)} y1={pad.t} y2={pad.t + h} stroke="var(--nb-muted)" strokeWidth={1} />
              <circle cx={sx(hp.x)} cy={sy(hp.y)} r={5} fill={INK} stroke="var(--nb-paper)" strokeWidth={2} />
            </g>
          )}
        </svg>
      )}
      {hp && hover !== null && <Tooltip x={sx(hp.x)} y={sy(hp.y)} width={width}>{tooltip ? tooltip(hp, hover) : <>{formatX(hp.x)} · <b>{formatY(hp.y)}</b></>}</Tooltip>}
    </div>
  )
}

/* ───────── Bar chart: single series or two series grouped ───────── */

export function BarChart({
  groups, series, height = 220, yLabel, formatY = fmt, ariaLabel,
}: {
  groups: { label: string; values: number[] }[]
  series: { name: string; color: string }[]
  height?: number
  yLabel: string
  formatY?: (v: number) => string
  ariaLabel: string
}) {
  const { ref, width } = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<{ g: number; s: number } | null>(null)
  const pad = { l: 52, r: 10, t: 22, b: 30 }
  const w = Math.max(0, width - pad.l - pad.r)
  const h = height - pad.t - pad.b
  const max = Math.max(...groups.flatMap((g) => g.values), 0) * 1.12 || 1
  const sy = (v: number) => pad.t + (1 - v / max) * h
  const slot = w / Math.max(1, groups.length)
  const barW = Math.min(24, (slot * 0.7 - 2 * (series.length - 1)) / series.length)
  const barX = (g: number, s: number) => pad.l + g * slot + slot / 2 - (series.length * barW + (series.length - 1) * 2) / 2 + s * (barW + 2)
  const roundedTop = (x: number, y: number, bw: number, bh: number) => {
    const r = Math.min(4, bh, bw / 2)
    return `M${x},${y + bh}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${y + bh}Z`
  }
  const hv = hover ? groups[hover.g].values[hover.s] : null
  return (
    <div ref={ref} className="relative w-full">
      {series.length > 1 && (
        <div className="mb-2 flex flex-wrap gap-4 text-xs font-semibold" aria-hidden="true">
          {series.map((s) => <span key={s.name} className="flex items-center gap-1.5"><span className="inline-block size-3 rounded-[3px]" style={{ background: s.color }} />{s.name}</span>)}
        </div>
      )}
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} onPointerLeave={() => setHover(null)}>
          {niceTicks(0, max, 4).map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + w} y1={sy(t)} y2={sy(t)} stroke={GRID} strokeWidth={1} />
              <text x={pad.l - 6} y={sy(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={MUTED} style={{ fontVariantNumeric: 'tabular-nums' }}>{formatY(t)}</text>
            </g>
          ))}
          <text transform={`translate(12 ${pad.t + h / 2}) rotate(-90)`} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>{yLabel}</text>
          {groups.map((g, gi) => (
            <g key={g.label}>
              <text x={pad.l + gi * slot + slot / 2} y={pad.t + h + 18} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>{g.label}</text>
              {g.values.map((v, si) => {
                const x = barX(gi, si)
                const y = sy(v)
                return (
                  <g key={si} onPointerEnter={() => setHover({ g: gi, s: si })}>
                    <rect x={x - 4} y={pad.t} width={barW + 8} height={h} fill="transparent" />
                    <path d={roundedTop(x, y, barW, Math.max(0, pad.t + h - y))} fill={series[si].color} opacity={hover && (hover.g !== gi || hover.s !== si) ? 0.55 : 1} />
                  </g>
                )
              })}
            </g>
          ))}
          <line x1={pad.l} x2={pad.l + w} y1={pad.t + h} y2={pad.t + h} stroke="var(--nb-line)" strokeWidth={1} />
        </svg>
      )}
      {hover && hv !== null && (
        <Tooltip x={barX(hover.g, hover.s)} y={sy(hv)} width={width}>
          {groups[hover.g].label}{series.length > 1 ? ` · ${series[hover.s].name}` : ''}<br /><b>{formatY(hv)}</b>
        </Tooltip>
      )}
    </div>
  )
}

/* ───────── Strip plot: one value per item, two categories ───────── */

export function StripPlot({
  items, series, height = 150, xLabel, formatX = fmt, ariaLabel, threshold,
}: {
  items: { value: number; series: number; label: string }[]
  series: { name: string; color: string }[]
  height?: number
  xLabel: string
  formatX?: (v: number) => string
  ariaLabel: string
  threshold?: { value: number; left: string; right: string }
}) {
  const { ref, width } = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const pad = { l: 88, r: 14, t: 18, b: 34 }
  const w = Math.max(0, width - pad.l - pad.r)
  const rowH = (height - pad.t - pad.b) / series.length
  const ext = Math.max(...items.map((d) => Math.abs(d.value)), 0.1) * 1.1
  const sx = (v: number) => pad.l + ((v + ext) / (2 * ext)) * w
  const cy = (s: number, i: number) => pad.t + rowH * s + rowH / 2 + (((i * 7) % 5) - 2) * Math.min(4, rowH / 8)
  const hp = hover !== null ? items[hover] : null
  return (
    <div ref={ref} className="relative w-full">
      <div className="mb-2 flex flex-wrap gap-4 text-xs font-semibold" aria-hidden="true">
        {series.map((s) => <span key={s.name} className="flex items-center gap-1.5"><span className="inline-block size-3 rounded-full" style={{ background: s.color }} />{s.name}</span>)}
      </div>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} onPointerLeave={() => setHover(null)}>
          {series.map((s, si) => (
            <g key={s.name}>
              <line x1={pad.l} x2={pad.l + w} y1={pad.t + rowH * si + rowH / 2} y2={pad.t + rowH * si + rowH / 2} stroke={GRID} strokeWidth={1} />
              <text x={pad.l - 8} y={pad.t + rowH * si + rowH / 2} dy="0.32em" textAnchor="end" fontSize={11} fontWeight={700} fill={INK}>{s.name}</text>
            </g>
          ))}
          {threshold && (
            <g>
              <line x1={sx(threshold.value)} x2={sx(threshold.value)} y1={pad.t - 6} y2={pad.t + rowH * series.length} stroke={INK} strokeWidth={1} />
              <text x={sx(threshold.value) - 6} y={pad.t - 8} textAnchor="end" fontSize={10} fontWeight={700} fill={MUTED}>← {threshold.left}</text>
              <text x={sx(threshold.value) + 6} y={pad.t - 8} fontSize={10} fontWeight={700} fill={MUTED}>{threshold.right} →</text>
            </g>
          )}
          {niceTicks(-ext, ext, Math.max(2, Math.floor(w / 70))).map((t) => (
            <text key={t} x={sx(t)} y={height - pad.b + 16} textAnchor="middle" fontSize={11} fill={MUTED} style={{ fontVariantNumeric: 'tabular-nums' }}>{formatX(t)}</text>
          ))}
          <text x={pad.l + w / 2} y={height - 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>{xLabel}</text>
          {items.map((d, i) => (
            <g key={i} onPointerEnter={() => setHover(i)}>
              <circle cx={sx(d.value)} cy={cy(d.series, i)} r={10} fill="transparent" />
              <circle cx={sx(d.value)} cy={cy(d.series, i)} r={hover === i ? 6 : 4.5} fill={series[d.series].color} stroke="var(--nb-paper)" strokeWidth={2} />
            </g>
          ))}
        </svg>
      )}
      {hp && hover !== null && <Tooltip x={sx(hp.value)} y={cy(hp.series, hover)} width={width}>{hp.label}</Tooltip>}
    </div>
  )
}
