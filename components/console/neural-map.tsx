'use client'

import { useEffect, useRef } from 'react'

/**
 * Neural map — the console centrepiece.
 * A seven-layer node graph (5·5·6·9·6·5·5, matching the reference print) drawn on canvas with:
 * layered web of synapses, cascading signal pulses that converge on the core layer, excited halos,
 * pointer-follow heat, click-to-fire waves, depth parallax and a faint targeting reticle.
 * Pauses off-screen and renders a single still frame under prefers-reduced-motion.
 */

const LAYER_SIZES = [5, 5, 6, 9, 6, 5, 5] as const
const LAYER_SPREAD = [0.44, 0.53, 0.65, 0.84, 0.65, 0.53, 0.44] as const
const LAYER_RADIUS = [0.03, 0.03, 0.035, 0.042, 0.035, 0.03, 0.03] as const
const CENTER_LAYER = 3

const LAYER_OFFSETS: number[] = []
let total = 0
for (const size of LAYER_SIZES) {
  LAYER_OFFSETS.push(total)
  total += size
}
const NODE_COUNT = total
const NODE_LAYER: number[] = []
const NODE_ROW: number[] = []
LAYER_SIZES.forEach((size, layer) => {
  for (let row = 0; row < size; row++) {
    NODE_LAYER.push(layer)
    NODE_ROW.push(row)
  }
})

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const INIT_RAND = mulberry32(0x5eed1234)
const NODE_Z = Array.from({ length: NODE_COUNT }, () => INIT_RAND() * 2 - 1)
const NODE_PHASE = Array.from({ length: NODE_COUNT }, () => INIT_RAND() * Math.PI * 2)

type Edge = { a: number; b: number; skip: boolean; z: number }

const buildEdges = (): Edge[] => {
  const rand = mulberry32(0x0f1e2d3c)
  const edges: Edge[] = []
  const seen = new Set<number>()
  const add = (a: number, b: number, skip: boolean) => {
    const key = a * 100 + b
    if (seen.has(key)) return
    seen.add(key)
    edges.push({ a, b, skip, z: (NODE_Z[a] + NODE_Z[b]) / 2 })
  }
  for (let layer = 0; layer < LAYER_SIZES.length - 1; layer++) {
    for (let i = 0; i < LAYER_SIZES[layer]; i++) {
      for (let j = 0; j < LAYER_SIZES[layer + 1]; j++) {
        if (rand() < 0.8) add(LAYER_OFFSETS[layer] + i, LAYER_OFFSETS[layer + 1] + j, false)
      }
    }
  }
  for (let layer = 0; layer < LAYER_SIZES.length - 2; layer++) {
    for (let i = 0; i < LAYER_SIZES[layer]; i++) {
      for (let j = 0; j < LAYER_SIZES[layer + 2]; j++) {
        if (rand() < 0.13) add(LAYER_OFFSETS[layer] + i, LAYER_OFFSETS[layer + 2] + j, true)
      }
    }
  }
  return edges
}

const EDGES = buildEdges()
const OUT: number[][] = Array.from({ length: NODE_COUNT }, () => [])
const INC: number[][] = Array.from({ length: NODE_COUNT }, () => [])
EDGES.forEach((edge, index) => {
  OUT[edge.a].push(index)
  INC[edge.b].push(index)
})

type Palette = {
  ink: [number, number, number]
  grid: [number, number, number]
  fill: string
  pulseRgb: [string, string, string]
}

const DARK_PALETTE: Palette = {
  ink: [214, 229, 208],
  grid: [125, 255, 178],
  fill: '#0a110d',
  pulseRgb: ['125,255,178', '255,180,92', '121,184,255'],
}
const LIGHT_PALETTE: Palette = {
  ink: [16, 22, 15],
  grid: [26, 122, 75],
  fill: '#f6f3e6',
  pulseRgb: ['26,122,75', '178,96,27', '44,95,143'],
}

const rgba = (rgb: [number, number, number], alpha: number) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`

type Pulse = { edge: number; dir: 1 | -1; t: number; speed: number; color: number; strength: number; trail: number }
type Ring = { x: number; y: number; r: number; maxR: number; speed: number; color: number; alpha: number }
type Point = { x: number; y: number; r: number }

function makeGlow(rgb: string): HTMLCanvasElement {
  const sprite = document.createElement('canvas')
  sprite.width = 64
  sprite.height = 64
  const g = sprite.getContext('2d')
  if (g) {
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, `rgba(${rgb},1)`)
    gradient.addColorStop(0.22, `rgba(${rgb},0.55)`)
    gradient.addColorStop(0.55, `rgba(${rgb},0.12)`)
    gradient.addColorStop(1, `rgba(${rgb},0)`)
    g.fillStyle = gradient
    g.fillRect(0, 0, 64, 64)
  }
  return sprite
}

export function NeuralMap({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const states = Array.from({ length: NODE_COUNT }, () => ({ hot: 0, excite: 0 }))
    const pulses: Pulse[] = []
    const rings: Ring[] = []
    const pointer = { x: 0, y: 0, active: false }
    const parallax = { x: 0, y: 0 }
    const view = { w: 0, h: 0, dpr: 1 }
    let points: Point[] = []
    let palette = DARK_PALETTE
    let sprites = palette.pulseRgb.map(makeGlow)
    let raf = 0
    let visible = true
    let last = 0
    let time = 0
    let waveTimer = 0.35
    let hotSpawnTimer = 0

    const syncPalette = () => {
      const next = document.documentElement.classList.contains('dark') ? DARK_PALETTE : LIGHT_PALETTE
      if (next !== palette) {
        palette = next
        sprites = palette.pulseRgb.map(makeGlow)
      }
    }

    const layout = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (w === 0 || h === 0) return
      if (view.w !== w || view.h !== h || view.dpr !== dpr) {
        view.w = w
        view.h = h
        view.dpr = dpr
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      const compact = w < 520
      const padX = w * (compact ? 0.09 : 0.085)
      const usable = w - padX * 2
      const cx = w / 2
      const cy = h / 2
      const base = Math.min(w, h * 1.08)
      const next: Point[] = []
      for (let i = 0; i < NODE_COUNT; i++) {
        const layer = NODE_LAYER[i]
        const row = NODE_ROW[i]
        const size = LAYER_SIZES[layer]
        const colX = padX + (layer / (LAYER_SIZES.length - 1)) * usable
        const jitter = (NODE_PHASE[i] - Math.PI) * 0.006 * w
        const y = cy + (row / (size - 1) - 0.5) * h * LAYER_SPREAD[layer]
        const radius = Math.max(7, Math.min(21, base * LAYER_RADIUS[layer] * (1 + NODE_Z[i] * 0.09)))
        next.push({ x: colX + jitter, y, r: radius })
      }
      points = next
    }

    const pushPulse = (edge: number, dir: 1 | -1, strength: number, color?: number, speed?: number) => {
      if (pulses.length > 170) return
      const pick = color ?? (Math.random() < 0.7 ? 0 : Math.random() < 0.72 ? 1 : 2)
      pulses.push({ edge, dir, t: 0, speed: speed ?? 0.8 + Math.random() * 0.75, color: pick, strength, trail: 0.14 + Math.random() * 0.1 })
    }

    const addRing = (node: number, color: number, strength: number) => {
      const p = points[node]
      if (!p) return
      rings.push({ x: p.x, y: p.y, r: p.r * 1.1, maxR: p.r * (5 + strength * 3), speed: p.r * 5.5, color, alpha: 0.65 * strength })
    }

    /** Fire along centre-ward edges from a node (used on click and near the pointer). */
    const fireFrom = (node: number, count: number) => {
      const layer = NODE_LAYER[node]
      const candidates = layer < CENTER_LAYER ? OUT[node] : layer > CENTER_LAYER ? INC[node] : []
      const dir: 1 | -1 = layer < CENTER_LAYER ? 1 : -1
      if (!candidates.length) return
      const pool = [...candidates]
      for (let n = 0; n < count && pool.length; n++) {
        const index = Math.floor(Math.random() * pool.length)
        const [edge] = pool.splice(index, 1)
        pushPulse(edge, dir, 1, n === 0 ? undefined : 1)
      }
      states[node].excite = 1
    }

    const spawnWave = (side: 'left' | 'right') => {
      const layer = side === 'left' ? 0 : LAYER_SIZES.length - 1
      const dir: 1 | -1 = side === 'left' ? 1 : -1
      const start = LAYER_OFFSETS[layer] + Math.floor(Math.random() * LAYER_SIZES[layer])
      const starters = [start]
      if (Math.random() < 0.55) {
        const second = LAYER_OFFSETS[layer] + Math.floor(Math.random() * LAYER_SIZES[layer])
        if (second !== start) starters.push(second)
      }
      for (const node of starters) fireFrom(node, 1)
    }

    const advancePulse = (pulse: Pulse) => {
      const edge = EDGES[pulse.edge]
      const arrived = pulse.dir === 1 ? edge.b : edge.a
      const state = states[arrived]
      state.excite = Math.min(1.15, state.excite + 0.85 * pulse.strength)
      const layer = NODE_LAYER[arrived]
      if (layer === CENTER_LAYER) {
        const color = pulse.color === 0 ? 0 : pulse.color
        addRing(arrived, color, pulse.strength)
        if (Math.random() < 0.35) addRing(arrived, color, pulse.strength * 0.6)
        return
      }
      const options = layer < CENTER_LAYER ? OUT[arrived] : INC[arrived]
      if (!options.length) return
      const branch = () => {
        const edgeIndex = options[Math.floor(Math.random() * options.length)]
        const nextEdge = EDGES[edgeIndex]
        const jump = nextEdge.skip ? 0.82 : 1
        pushPulse(edgeIndex, pulse.dir, pulse.strength * jump, pulse.color === 0 && Math.random() < 0.12 ? (Math.random() < 0.5 ? 1 : 2) : pulse.color, pulse.speed * (0.92 + Math.random() * 0.2))
      }
      branch()
      if (Math.random() < 0.5) branch()
    }

    const nearestNode = () => {
      if (!pointer.active || !points.length) return -1
      let best = -1
      let bestDist = 34 * 34
      for (let i = 0; i < points.length; i++) {
        const dx = points[i].x - pointer.x
        const dy = points[i].y - pointer.y
        const d = dx * dx + dy * dy
        if (d < bestDist) {
          bestDist = d
          best = i
        }
      }
      return best
    }

    const drawReticle = () => {
      const { w, h } = view
      const cx = w / 2
      const cy = h / 2
      const radius = Math.min(w, h) * 0.43
      ctx.save()
      ctx.strokeStyle = rgba(palette.grid, 0.16)
      ctx.lineWidth = 1
      ctx.setLineDash([2, 7])
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.strokeStyle = rgba(palette.grid, 0.22)
      for (let k = 0; k < 4; k++) {
        const angle = (Math.PI / 2) * k + time * 0.05
        const x1 = cx + Math.cos(angle) * (radius - 6)
        const y1 = cy + Math.sin(angle) * (radius - 6)
        const x2 = cx + Math.cos(angle) * (radius + 6)
        const y2 = cy + Math.sin(angle) * (radius + 6)
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
      ctx.setLineDash([1, 5])
      ctx.strokeStyle = rgba(palette.grid, 0.1)
      ctx.beginPath()
      ctx.moveTo(cx - radius * 0.72, cy)
      ctx.lineTo(cx + radius * 0.72, cy)
      ctx.moveTo(cx, cy - radius * 0.72)
      ctx.lineTo(cx, cy + radius * 0.72)
      ctx.stroke()
      ctx.restore()
    }

    const render = (animate: boolean) => {
      const { w, h, dpr } = view
      if (!w || !h || !points.length) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      syncPalette()

      const pos = points.map((p, i) => ({
        x: p.x + Math.sin(time * 0.55 + NODE_PHASE[i]) * 1.8 + parallax.x * NODE_Z[i] * 7,
        y: p.y + Math.cos(time * 0.48 + NODE_PHASE[i] * 1.6) * 2.4 + parallax.y * NODE_Z[i] * 7,
        r: p.r,
      }))

      drawReticle()

      // 1 — synapse web
      ctx.lineWidth = 1
      for (const edge of EDGES) {
        const a = pos[edge.a]
        const b = pos[edge.b]
        const sa = states[edge.a]
        const sb = states[edge.b]
        const heat = Math.max(sa.hot, sb.hot, sa.excite * 0.55, sb.excite * 0.55)
        if (heat > 0.35) {
          ctx.strokeStyle = rgba(palette.grid, Math.min(0.5, 0.08 + heat * 0.34))
        } else {
          ctx.strokeStyle = rgba(palette.ink, (edge.skip ? 0.07 : 0.125) + edge.z * 0.04 + heat * 0.2)
        }
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      // 2 — excited halos
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < NODE_COUNT; i++) {
        const state = states[i]
        const glowStrength = Math.max(state.excite, state.hot * 0.6)
        if (glowStrength < 0.03) continue
        const p = pos[i]
        const size = p.r * (5.5 + glowStrength * 4.5)
        ctx.globalAlpha = Math.min(1, glowStrength * 0.9)
        // phosphor for arriving signals, instrument blue for pointer heat
        const sprite = state.excite >= state.hot * 0.6 ? sprites[0] : sprites[2]
        ctx.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size)
      }
      ctx.restore()

      // 3 — nodes
      for (let i = 0; i < NODE_COUNT; i++) {
        const p = pos[i]
        const state = states[i]
        const heat = Math.min(1, Math.max(state.hot, state.excite * 0.8))
        const boost = 1 + heat * 0.1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * boost, 0, Math.PI * 2)
        ctx.fillStyle = palette.fill
        ctx.fill()
        ctx.lineWidth = 1.25 + heat * 0.7
        ctx.strokeStyle = heat > 0.1 ? rgba(palette.grid, 0.55 + heat * 0.45) : rgba(palette.ink, 0.6)
        ctx.stroke()
        if (heat > 0.04) {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * boost * 0.42, 0, Math.PI * 2)
          ctx.fillStyle = rgba(palette.grid, Math.min(0.95, 0.2 + heat * 0.8))
          ctx.fill()
        }
      }

      // 4 — travelling pulses
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (const pulse of pulses) {
        const edge = EDGES[pulse.edge]
        const from = pos[pulse.dir === 1 ? edge.a : edge.b]
        const to = pos[pulse.dir === 1 ? edge.b : edge.a]
        const headT = Math.min(1, pulse.t)
        const tailT = Math.max(0, headT - pulse.trail)
        const hx = from.x + (to.x - from.x) * headT
        const hy = from.y + (to.y - from.y) * headT
        const tx = from.x + (to.x - from.x) * tailT
        const ty = from.y + (to.y - from.y) * tailT
        const rgb = palette.pulseRgb[pulse.color]
        // soft lane
        ctx.strokeStyle = `rgba(${rgb},${(0.16 * pulse.strength).toFixed(3)})`
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.stroke()
        // bright filament
        ctx.strokeStyle = `rgba(${rgb},${(0.9 * pulse.strength).toFixed(3)})`
        ctx.lineWidth = 1.6 + pulse.strength * 0.6
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.stroke()
        // head spark
        const size = 22 + pulse.strength * 14
        ctx.globalAlpha = Math.min(1, 0.85 * pulse.strength)
        ctx.drawImage(sprites[pulse.color], hx - size / 2, hy - size / 2, size, size)
        ctx.globalAlpha = 1
      }

      // 5 — arrival rings
      for (const ring of rings) {
        const fade = Math.max(0, 1 - ring.r / ring.maxR)
        ctx.strokeStyle = `rgba(${palette.pulseRgb[ring.color]},${(ring.alpha * fade).toFixed(3)})`
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.restore()
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
      last = now
      time += dt

      // pointer heat + parallax smoothing
      const nearest = nearestNode()
      const rect = canvas.getBoundingClientRect()
      const px = rect.width ? ((pointer.x / rect.width) - 0.5) * 2 : 0
      const py = rect.height ? ((pointer.y / rect.height) - 0.5) * 2 : 0
      parallax.x += ((pointer.active ? -px : 0) - parallax.x) * Math.min(1, dt * 4)
      parallax.y += ((pointer.active ? -py : 0) - parallax.y) * Math.min(1, dt * 4)
      const smooth = Math.min(1, dt * 12)
      for (let i = 0; i < NODE_COUNT; i++) {
        const s = states[i]
        const target = i === nearest ? 1 : 0
        s.hot += (target - s.hot) * smooth
        s.excite *= Math.pow(0.06, dt)
      }
      if (nearest >= 0) {
        hotSpawnTimer += dt
        if (hotSpawnTimer > 0.24) {
          hotSpawnTimer = 0
          if (NODE_LAYER[nearest] !== CENTER_LAYER) fireFrom(nearest, 1)
          else addRing(nearest, 0, 0.8)
        }
      }

      // ambient waves
      waveTimer -= dt
      if (waveTimer <= 0) {
        waveTimer = 0.7 + Math.random() * 0.6
        spawnWave(Math.random() < 0.5 ? 'left' : 'right')
      }

      // integrate pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i]
        pulse.t += dt * pulse.speed
        if (pulse.t >= 1) {
          pulses.splice(i, 1)
          advancePulse(pulse)
        }
      }
      // integrate rings
      for (let i = rings.length - 1; i >= 0; i--) {
        rings[i].r += dt * rings[i].speed
        if (rings[i].r >= rings[i].maxR) rings.splice(i, 1)
      }

      render(true)
      raf = requestAnimationFrame(loop)
    }

    const start = () => {
      if (raf || reduce) return
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }
    const redrawStatic = () => {
      if (!reduce) return
      // a composed still: a few nodes pre-excited so the frame still reads as alive
      states.forEach((s, i) => {
        s.excite = i % 9 === 3 ? 0.75 : i % 5 === 0 ? 0.3 : 0
        s.hot = i === LAYER_OFFSETS[CENTER_LAYER] + 4 ? 0.8 : 0
      })
      time = 1.2
      render(false)
    }

    const resize = () => {
      layout()
      if (reduce) redrawStatic()
    }

    layout()
    if (reduce) redrawStatic()

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    const intersection = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true
      if (visible) start()
      else stop()
    }, { threshold: 0.05 })
    intersection.observe(canvas)

    const themeObserver = new MutationObserver(() => {
      syncPalette()
      if (reduce) render(false)
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
    }
    const onPointerLeave = () => { pointer.active = false }
    const onPointerDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
      if (!points.length) return
      let best = 0
      let bestDist = Infinity
      points.forEach((p, i) => {
        const d = (p.x - pointer.x) ** 2 + (p.y - pointer.y) ** 2
        if (d < bestDist) { bestDist = d; best = i }
      })
      const layer = NODE_LAYER[best]
      if (layer === CENTER_LAYER) {
        states[best].excite = 1.2
        addRing(best, 0, 1.1)
        addRing(best, 1, 0.7)
      } else {
        fireFrom(best, 3)
        rings.push({ x: points[best].x, y: points[best].y, r: points[best].r, maxR: points[best].r * 6, speed: points[best].r * 6, color: 2, alpha: 0.5 })
      }
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointerdown', onPointerDown)

    return () => {
      stop()
      resizeObserver.disconnect()
      intersection.disconnect()
      themeObserver.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={`block size-full touch-pan-y select-none ${className}`}
      role="img"
      aria-label="Live neural map: seven layers of connected nodes. Signal pulses cascade inward from both sides and ignite the core."
    />
  )
}
