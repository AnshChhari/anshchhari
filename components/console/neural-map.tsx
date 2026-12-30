'use client'

import { useEffect, useRef } from 'react'

/**
 * Neural map — the console centrepiece.
 * A seven-layer network (5·5·6·9·6·5·5, matching the reference print) rendered
 * like a training visualiser: neuron columns, connections weighted by thickness
 * and brightness, and green neon activation rays sweeping forward while a dimmer
 * backpropagation pass returns to the input. One hue only — phosphor green.
 *
 * Performance: the reticle, the weighted synapse web and the resting neurons are
 * baked once into an offscreen canvas per resize/theme; each frame only draws
 * the active edges, firing neurons, pulses and rings. The pointer maps through
 * offsetX/offsetY (no per-frame layout reads), frames adapt to slow devices,
 * and the loop stops off-screen, in background tabs and under reduced motion.
 */

const LAYER_SIZES = [5, 5, 6, 9, 6, 5, 5] as const
const LAYER_SPREAD = [0.44, 0.53, 0.65, 0.84, 0.65, 0.53, 0.44] as const
const LAYER_RADIUS = [0.03, 0.03, 0.035, 0.042, 0.035, 0.03, 0.03] as const
const LAYER_COUNT = LAYER_SIZES.length
const CENTER_LAYER = 3
const OUTPUT_LAYER = LAYER_COUNT - 1
const MAX_PULSES = 110
const LOW_POWER_PULSES = 56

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

type Edge = { a: number; b: number; skip: boolean; w: number }

const buildEdges = (): Edge[] => {
  const rand = mulberry32(0x0f1e2d3c)
  const edges: Edge[] = []
  const seen = new Set<number>()
  const add = (a: number, b: number, skip: boolean) => {
    const key = a * 100 + b
    if (seen.has(key)) return
    seen.add(key)
    edges.push({ a, b, skip, w: 0.28 + Math.pow(rand(), 0.8) * 0.72 })
  }
  for (let layer = 0; layer < LAYER_COUNT - 1; layer++) {
    for (let i = 0; i < LAYER_SIZES[layer]; i++) {
      for (let j = 0; j < LAYER_SIZES[layer + 1]; j++) {
        if (rand() < 0.74) add(LAYER_OFFSETS[layer] + i, LAYER_OFFSETS[layer + 1] + j, false)
      }
    }
  }
  for (let layer = 0; layer < LAYER_COUNT - 2; layer++) {
    for (let i = 0; i < LAYER_SIZES[layer]; i++) {
      for (let j = 0; j < LAYER_SIZES[layer + 2]; j++) {
        if (rand() < 0.09) add(LAYER_OFFSETS[layer] + i, LAYER_OFFSETS[layer + 2] + j, true)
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
const strongestFirst = (a: number, b: number) => EDGES[b].w - EDGES[a].w
OUT.forEach((list) => list.sort(strongestFirst))
INC.forEach((list) => list.sort(strongestFirst))

type Palette = { green: string; ink: string; fill: string }

const DARK_PALETTE: Palette = { green: '125,255,178', ink: '214,229,208', fill: '#0a110d' }
const LIGHT_PALETTE: Palette = { green: '26,122,75', ink: '16,22,15', fill: '#f6f3e6' }

const rgba = (rgb: string, alpha: number) => `rgba(${rgb},${alpha.toFixed(3)})`

type Pulse = { edge: number; dir: 1 | -1; t: number; speed: number; strength: number; trail: number; back: boolean }
type Ring = { node: number; r: number; maxR: number; speed: number; alpha: number }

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

    const still = document.createElement('canvas')
    const sctx = still.getContext('2d')
    if (!sctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const states = Array.from({ length: NODE_COUNT }, () => ({ hot: 0, excite: 0 }))
    const pulses: Pulse[] = []
    const arrived: Pulse[] = []
    const rings: Ring[] = []
    const px = new Float32Array(NODE_COUNT)
    const py = new Float32Array(NODE_COUNT)
    const pr = new Float32Array(NODE_COUNT)
    const pointer = { x: 0, y: 0, active: false }
    const parallax = { x: 0, y: 0 }
    const view = { w: 0, h: 0, dpr: 1 }
    let palette = document.documentElement.classList.contains('dark') ? DARK_PALETTE : LIGHT_PALETTE
    let greenCss = `rgb(${palette.green})`
    let glow = makeGlow(palette.green)
    let raf = 0
    let visible = true
    let lastDraw = 0
    let waveTimer = 0.55
    let backTimer = 0
    let hotTimer = 0
    let lowPower = false
    let qualityChecked = false
    let sampleFrames = 0
    let sampleTime = 0

    const bakeStatic = (w: number, h: number, cx: number, cy: number) => {
      const dpr = view.dpr
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sctx.clearRect(0, 0, w, h)

      // ── targeting reticle ──
      const radius = Math.min(w, h) * 0.43
      sctx.save()
      sctx.lineWidth = 1
      sctx.strokeStyle = rgba(palette.green, 0.15)
      sctx.setLineDash([2, 7])
      sctx.beginPath()
      sctx.arc(cx, cy, radius, 0, Math.PI * 2)
      sctx.stroke()
      sctx.setLineDash([])
      sctx.strokeStyle = rgba(palette.green, 0.2)
      for (let k = 0; k < 4; k++) {
        const angle = (Math.PI / 2) * k
        sctx.beginPath()
        sctx.moveTo(cx + Math.cos(angle) * (radius - 6), cy + Math.sin(angle) * (radius - 6))
        sctx.lineTo(cx + Math.cos(angle) * (radius + 6), cy + Math.sin(angle) * (radius + 6))
        sctx.stroke()
      }
      sctx.setLineDash([1, 5])
      sctx.strokeStyle = rgba(palette.green, 0.09)
      sctx.beginPath()
      sctx.moveTo(cx - radius * 0.72, cy)
      sctx.lineTo(cx + radius * 0.72, cy)
      sctx.moveTo(cx, cy - radius * 0.72)
      sctx.lineTo(cx, cy + radius * 0.72)
      sctx.stroke()
      sctx.restore()

      // ── weighted synapse web: weight reads as thickness + brightness ──
      sctx.lineCap = 'round'
      for (const edge of EDGES) {
        const alpha = (edge.skip ? 0.04 : 0.05) + edge.w * (edge.skip ? 0.08 : 0.14)
        sctx.strokeStyle = rgba(palette.green, Math.min(0.26, alpha))
        sctx.lineWidth = 0.5 + edge.w * (edge.skip ? 0.5 : 1.05)
        sctx.beginPath()
        sctx.moveTo(px[edge.a], py[edge.a])
        sctx.lineTo(px[edge.b], py[edge.b])
        sctx.stroke()
      }

      // ── resting neurons ──
      for (let i = 0; i < NODE_COUNT; i++) {
        sctx.beginPath()
        sctx.arc(px[i], py[i], pr[i], 0, Math.PI * 2)
        sctx.fillStyle = palette.fill
        sctx.fill()
        sctx.lineWidth = 1.2
        sctx.strokeStyle = rgba(palette.green, 0.42 + NODE_Z[i] * 0.07)
        sctx.stroke()
      }
    }

    const layout = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w === 0 || h === 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5)
      view.w = w
      view.h = h
      view.dpr = dpr
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      still.width = canvas.width
      still.height = canvas.height

      const compact = w < 520
      const padX = w * (compact ? 0.09 : 0.085)
      const usable = w - padX * 2
      const cx = w / 2
      const cy = h / 2
      const base = Math.min(w, h * 1.08)
      for (let i = 0; i < NODE_COUNT; i++) {
        const layer = NODE_LAYER[i]
        const row = NODE_ROW[i]
        const size = LAYER_SIZES[layer]
        const jitter = (NODE_PHASE[i] - Math.PI) * 0.006 * w
        px[i] = padX + (layer / (LAYER_COUNT - 1)) * usable + jitter
        py[i] = cy + (row / (size - 1) - 0.5) * h * LAYER_SPREAD[layer]
        pr[i] = Math.max(7, Math.min(21, base * LAYER_RADIUS[layer] * (1 + NODE_Z[i] * 0.09)))
      }
      bakeStatic(w, h, cx, cy)
      if (reduce) drawStill()
    }

    const spawnPulse = (edge: number, dir: 1 | -1, strength: number, back: boolean, speed: number) => {
      if (pulses.length >= (lowPower ? LOW_POWER_PULSES : MAX_PULSES)) return
      pulses.push({ edge, dir, t: 0, speed, strength, trail: 0.1 + Math.random() * 0.09, back })
    }

    const addRing = (node: number, strength: number, back: boolean) => {
      if (rings.length > 36) return
      rings.push({
        node,
        r: pr[node] * 1.15,
        maxR: pr[node] * (3.4 + strength * 2.1),
        speed: pr[node] * (4.2 + strength * 1.4),
        alpha: (back ? 0.32 : 0.58) * strength,
      })
    }

    const pickBranch = (options: number[], avoid = -1) => {
      const pool = options.length > 1 && avoid >= 0 ? options.filter((index) => index !== avoid) : options
      // Favour the three strongest weights near the head, then drift into the rest of the fan.
      const head = Math.min(3, pool.length)
      return pool[Math.random() < 0.72 ? Math.floor(Math.random() * head) : Math.floor(Math.random() * pool.length)]
    }

    const fireFromNode = (node: number, dir: 1 | -1, count: number, strength: number, back: boolean) => {
      const options = dir === 1 ? OUT[node] : INC[node]
      if (!options.length) return
      const speed = back ? 1.15 + Math.random() * 0.45 : 1.65 + Math.random() * 0.55
      const first = pickBranch(options)
      spawnPulse(first, dir, strength, back, speed)
      if (count > 1 && options.length > 1) {
        spawnPulse(pickBranch(options, first), dir, strength * 0.86, back, speed * (0.9 + Math.random() * 0.2))
      }
      states[node].excite = Math.max(states[node].excite, Math.min(1.15, strength + 0.15))
    }

    const launchForward = () => {
      const starters = 2 + (Math.random() < 0.55 ? 1 : 0)
      const used = new Set<number>()
      for (let n = 0; n < starters; n++) {
        const node = LAYER_OFFSETS[0] + Math.floor(Math.random() * LAYER_SIZES[0])
        if (used.has(node)) continue
        used.add(node)
        fireFromNode(node, 1, 2, 1, false)
        addRing(node, 0.45, false)
      }
      backTimer = 0.9 + Math.random() * 0.7
    }

    const launchBack = () => {
      const starters = 1 + (Math.random() < 0.5 ? 1 : 0)
      for (let n = 0; n < starters; n++) {
        const node = LAYER_OFFSETS[OUTPUT_LAYER] + Math.floor(Math.random() * LAYER_SIZES[OUTPUT_LAYER])
        fireFromNode(node, -1, 2, 0.62, true)
        addRing(node, 0.35, true)
      }
    }

    const advancePulse = (pulse: Pulse) => {
      const edge = EDGES[pulse.edge]
      const arrivedNode = pulse.dir === 1 ? edge.b : edge.a
      const state = states[arrivedNode]
      state.excite = Math.min(1.2, state.excite + (pulse.back ? 0.45 : 0.78) * pulse.strength)
      const layer = NODE_LAYER[arrivedNode]
      if (layer === CENTER_LAYER) addRing(arrivedNode, pulse.strength, pulse.back)
      if (layer === (pulse.dir === 1 ? OUTPUT_LAYER : 0)) {
        addRing(arrivedNode, pulse.strength * 0.9, pulse.back)
        return
      }
      const options = pulse.dir === 1 ? OUT[arrivedNode] : INC[arrivedNode]
      if (!options.length) return
      const nextStrength = pulse.strength * (pulse.back ? 0.87 : 0.9)
      const speed = pulse.speed * (0.92 + Math.random() * 0.18)
      const first = pickBranch(options)
      spawnPulse(first, pulse.dir, nextStrength, pulse.back, speed)
      if (Math.random() < 0.38 && options.length > 1) {
        spawnPulse(pickBranch(options, first), pulse.dir, nextStrength * 0.82, pulse.back, speed)
      }
    }

    const nearestNode = () => {
      if (!pointer.active) return -1
      let best = -1
      let bestDist = 0
      for (let i = 0; i < NODE_COUNT; i++) {
        const dx = px[i] - pointer.x
        const dy = py[i] - pointer.y
        const reach = pr[i] + 18
        const d = dx * dx + dy * dy
        if (d < reach * reach && (best === -1 || d < bestDist)) {
          best = i
          bestDist = d
        }
      }
      return best
    }

    const drawDynamic = () => {
      ctx.lineCap = 'round'

      // 1 — excited synapses
      ctx.strokeStyle = greenCss
      for (const edge of EDGES) {
        const sa = states[edge.a]
        const sb = states[edge.b]
        const heat = Math.max(sa.excite, sa.hot * 0.5, sb.excite, sb.hot * 0.5)
        if (heat < 0.04) continue
        ctx.globalAlpha = Math.min(0.55, heat * 0.5)
        ctx.lineWidth = 0.7 + edge.w * 1.25
        ctx.beginPath()
        ctx.moveTo(px[edge.a], py[edge.a])
        ctx.lineTo(px[edge.b], py[edge.b])
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // 2 — additive halos
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < NODE_COUNT; i++) {
        const state = states[i]
        const strength = Math.max(state.excite, state.hot * 0.7)
        if (strength < 0.05) continue
        const size = pr[i] * (4.6 + strength * 3.6)
        ctx.globalAlpha = Math.min(1, strength * 0.85)
        ctx.drawImage(glow, px[i] - size / 2, py[i] - size / 2, size, size)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      // 3 — firing neurons
      for (let i = 0; i < NODE_COUNT; i++) {
        const state = states[i]
        const heat = Math.max(state.excite, state.hot)
        if (heat < 0.06) continue
        ctx.globalAlpha = Math.min(1, 0.55 + heat * 0.45)
        ctx.lineWidth = 1.3 + heat * 0.9
        ctx.strokeStyle = greenCss
        ctx.beginPath()
        ctx.arc(px[i], py[i], pr[i] + 0.5, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = Math.min(0.95, heat * 0.9)
        ctx.fillStyle = greenCss
        ctx.beginPath()
        ctx.arc(px[i], py[i], pr[i] * (0.32 + heat * 0.14), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // 4 — travelling rays (forward bright, backprop thin) + arrival rings
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = greenCss
      ctx.fillStyle = greenCss
      for (let i = 0; i < pulses.length; i++) {
        const pulse = pulses[i]
        const edge = EDGES[pulse.edge]
        const fromNode = pulse.dir === 1 ? edge.a : edge.b
        const toNode = pulse.dir === 1 ? edge.b : edge.a
        const fx = px[fromNode]
        const fy = py[fromNode]
        const dx = px[toNode] - fx
        const dy = py[toNode] - fy
        const headT = pulse.t > 1 ? 1 : pulse.t
        const tailT = Math.max(0, headT - pulse.trail)
        const hx = fx + dx * headT
        const hy = fy + dy * headT
        const strength = pulse.strength
        if (!pulse.back) {
          ctx.globalAlpha = 0.15 * strength
          ctx.lineWidth = 5.5
          ctx.beginPath()
          ctx.moveTo(fx + dx * tailT, fy + dy * tailT)
          ctx.lineTo(hx, hy)
          ctx.stroke()
          ctx.globalAlpha = Math.min(1, 0.92 * strength)
          ctx.lineWidth = 1.2 + strength * 0.65
          ctx.beginPath()
          ctx.moveTo(fx + dx * tailT, fy + dy * tailT)
          ctx.lineTo(hx, hy)
          ctx.stroke()
          const size = 18 + strength * 12
          ctx.globalAlpha = Math.min(1, 0.8 * strength)
          ctx.drawImage(glow, hx - size / 2, hy - size / 2, size, size)
        } else {
          ctx.globalAlpha = Math.min(0.7, 0.58 * strength)
          ctx.lineWidth = 1 + strength * 0.4
          ctx.beginPath()
          ctx.moveTo(fx + dx * tailT, fy + dy * tailT)
          ctx.lineTo(hx, hy)
          ctx.stroke()
          const size = 12 + strength * 6
          ctx.globalAlpha = Math.min(0.6, 0.5 * strength)
          ctx.drawImage(glow, hx - size / 2, hy - size / 2, size, size)
        }
      }
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i]
        const fade = 1 - ring.r / ring.maxR
        if (fade <= 0) continue
        ctx.globalAlpha = ring.alpha * fade
        ctx.lineWidth = 1.3
        ctx.beginPath()
        ctx.arc(px[ring.node], py[ring.node], ring.r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const drawFrame = () => {
      const { w, h, dpr } = view
      if (!w || !h) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.save()
      if (parallax.x || parallax.y) ctx.translate(parallax.x, parallax.y)
      ctx.drawImage(still, 0, 0, w, h)
      drawDynamic()
      ctx.restore()
    }

    function drawStill() {
      if (!view.w || !view.h) return
      for (let i = 0; i < NODE_COUNT; i++) {
        const state = states[i]
        state.excite = i % 9 === 3 ? 0.75 : i % 5 === 0 ? 0.34 : 0
        state.hot = i === LAYER_OFFSETS[CENTER_LAYER] + 4 ? 0.8 : 0
      }
      rings.length = 0
      addRing(LAYER_OFFSETS[CENTER_LAYER] + 4, 0.9, false)
      addRing(LAYER_OFFSETS[CENTER_LAYER] + 1, 0.6, true)
      drawFrame()
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      const rawDt = lastDraw ? (now - lastDraw) / 1000 : 0.016
      if (lowPower && now - lastDraw < 31) {
        raf = requestAnimationFrame(loop)
        return
      }
      lastDraw = now

      // Sample real frame pacing once; drop to 30fps + 1x DPR if the device is struggling.
      if (!qualityChecked && rawDt < 0.2) {
        sampleFrames += 1
        sampleTime += rawDt
        if (sampleFrames >= 80) {
          qualityChecked = true
          if (sampleTime / sampleFrames > 0.024) {
            lowPower = true
            layout()
          }
        }
      }

      const dt = Math.min(0.05, rawDt)

      const nearest = nearestNode()
      const targetX = pointer.active ? -((pointer.x / view.w) - 0.5) * 2 * 4 : 0
      const targetY = pointer.active ? -((pointer.y / view.h) - 0.5) * 2 * 4 : 0
      const ease = Math.min(1, dt * 5)
      parallax.x += (targetX - parallax.x) * ease
      parallax.y += (targetY - parallax.y) * ease

      const heatEase = Math.min(1, dt * 12)
      const decay = Math.pow(0.08, dt)
      for (let i = 0; i < NODE_COUNT; i++) {
        const state = states[i]
        state.hot += ((i === nearest ? 1 : 0) - state.hot) * heatEase
        state.excite *= decay
      }

      if (nearest >= 0) {
        hotTimer += dt
        if (hotTimer > 0.24) {
          hotTimer = 0
          const layer = NODE_LAYER[nearest]
          if (layer < CENTER_LAYER) fireFromNode(nearest, 1, 1, 0.8, false)
          else if (layer > CENTER_LAYER) fireFromNode(nearest, -1, 1, 0.65, true)
          else addRing(nearest, 0.7, false)
        }
      }

      waveTimer -= dt
      if (waveTimer <= 0) {
        waveTimer = lowPower ? 3.3 + Math.random() * 1.1 : 2.3 + Math.random() * 1.2
        launchForward()
      }
      if (backTimer > 0) {
        backTimer -= dt
        if (backTimer <= 0) launchBack()
      }

      // advance + retire pulses, then fire arrivals (which may spawn successors)
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i]
        pulse.t += dt * pulse.speed
        if (pulse.t >= 1) {
          const lastPulse = pulses.pop()!
          if (i < pulses.length) pulses[i] = lastPulse
          arrived.push(pulse)
        }
      }
      for (let i = 0; i < arrived.length; i++) advancePulse(arrived[i])
      arrived.length = 0

      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i]
        ring.r += dt * ring.speed
        if (ring.r >= ring.maxR) {
          const lastRing = rings.pop()!
          if (i < rings.length) rings[i] = lastRing
        }
      }

      drawFrame()
      raf = requestAnimationFrame(loop)
    }

    const start = () => {
      if (raf || reduce || !visible || document.hidden) return
      lastDraw = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      arrived.length = 0
    }

    layout()

    const resizeObserver = new ResizeObserver(() => layout())
    resizeObserver.observe(canvas)

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
        if (visible) start()
        else stop()
      },
      { threshold: 0.05 },
    )
    intersection.observe(canvas)

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    const themeObserver = new MutationObserver(() => {
      const next = document.documentElement.classList.contains('dark') ? DARK_PALETTE : LIGHT_PALETTE
      if (next === palette) return
      palette = next
      greenCss = `rgb(${palette.green})`
      glow = makeGlow(palette.green)
      layout()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointer.x = event.offsetX
      pointer.y = event.offsetY
      pointer.active = true
    }
    const onPointerLeave = () => {
      pointer.active = false
    }
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType === 'touch') pointer.active = false
    }
    const onPointerDown = (event: PointerEvent) => {
      pointer.x = event.offsetX
      pointer.y = event.offsetY
      pointer.active = event.pointerType !== 'touch'
      if (!view.w || reduce) return
      let best = -1
      let bestDist = Infinity
      for (let i = 0; i < NODE_COUNT; i++) {
        const dx = px[i] - pointer.x
        const dy = py[i] - pointer.y
        const d = dx * dx + dy * dy
        if (d < bestDist) {
          bestDist = d
          best = i
        }
      }
      if (best < 0) return
      states[best].excite = 1.2
      addRing(best, 0.9, false)
      const layer = NODE_LAYER[best]
      if (layer < CENTER_LAYER) fireFromNode(best, 1, 3, 1, false)
      else if (layer > CENTER_LAYER) fireFromNode(best, -1, 3, 0.7, true)
      else addRing(best, 0.6, true)
      start()
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)

    return () => {
      stop()
      resizeObserver.disconnect()
      intersection.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={`block size-full touch-pan-y select-none ${className}`}
      role="img"
      aria-label="Live neural network: seven layers of green neurons with weighted connections. Activation rays sweep forward through the layers and a dimmer backpropagation pass returns to the input."
    />
  )
}
