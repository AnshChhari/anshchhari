// Pure geometry / link-budget / graph helpers for the mesh network analyzer.
// Everything is in an Earth-centred, Earth-fixed (ECF) frame, kilometres and seconds.

export const C_KM_S = 299_792.458 // speed of light in vacuum
export const OMEGA_EARTH = 7.292_115e-5 // Earth rotation rate, rad/s (WGS84)
export const WGS84_A = 6378.137 // equatorial radius, km
export const WGS84_F = 1 / 298.257_223_563
export const MEAN_EARTH_RADIUS = 6371.0088 // IUGG mean radius, km (used for great-circle distance)
export const FIBER_GROUP_INDEX = 1.4682 // typical single-mode fibre (e.g. SMF-28) at 1550 nm
// Objects outside this altitude band are excluded as re-entering or not part of the LEO mesh.
export const MIN_ALTITUDE_KM = 150
export const MAX_ALTITUDE_KM = 2000

export type Vec3 = [number, number, number]

const DEG = Math.PI / 180

export function geodeticToEcf(latDeg: number, lonDeg: number, heightKm = 0): Vec3 {
  const lat = latDeg * DEG
  const lon = lonDeg * DEG
  const e2 = WGS84_F * (2 - WGS84_F)
  const n = WGS84_A / Math.sqrt(1 - e2 * Math.sin(lat) ** 2)
  return [(n + heightKm) * Math.cos(lat) * Math.cos(lon), (n + heightKm) * Math.cos(lat) * Math.sin(lon), (n * (1 - e2) + heightKm) * Math.sin(lat)]
}

/** Unit normal to the WGS84 ellipsoid (local "up") at a geodetic latitude/longitude. */
export function upVector(latDeg: number, lonDeg: number): Vec3 {
  const lat = latDeg * DEG
  const lon = lonDeg * DEG
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]
}

export function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
export function dot(a: Vec3, b: Vec3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
export function norm(a: Vec3) {
  return Math.hypot(a[0], a[1], a[2])
}

/** Elevation of a satellite above the observer's local horizon, degrees. */
export function elevationDeg(observer: Vec3, up: Vec3, sat: Vec3): number {
  const r = sub(sat, observer)
  return Math.asin(dot(r, up) / norm(r)) / DEG
}

/**
 * True if the straight segment p→q stays above a sphere of radius minRadiusKm
 * (Earth radius + a grazing-altitude margin for atmosphere).
 */
export function lineOfSightClear(p: Vec3, q: Vec3, minRadiusKm: number): boolean {
  const d = sub(q, p)
  const dd = dot(d, d)
  const t = dd === 0 ? 0 : Math.max(0, Math.min(1, -dot(p, d) / dd))
  const closest: Vec3 = [p[0] + t * d[0], p[1] + t * d[1], p[2] + t * d[2]]
  return norm(closest) >= minRadiusKm
}

/** Range rate (km/s) of a satellite relative to a fixed ground observer; positive = receding. */
export function rangeRate(observer: Vec3, sat: Vec3, satVelEcf: Vec3): number {
  const r = sub(sat, observer)
  return dot(r, satVelEcf) / norm(r)
}

/** First-order Doppler shift (Hz) seen by the ground observer for a carrier in Hz. */
export function dopplerShiftHz(carrierHz: number, rangeRateKmS: number): number {
  return (-carrierHz * rangeRateKmS) / C_KM_S
}

/** Free-space path loss, dB: 20·log10(4π d f / c). */
export function fsplDb(distanceKm: number, frequencyMHz: number): number {
  return 20 * Math.log10((4 * Math.PI * distanceKm * 1e3 * frequencyMHz * 1e6) / (C_KM_S * 1e3))
}

/** Angle between the satellite's nadir direction and the direction to a target, degrees. */
export function offNadirDeg(sat: Vec3, target: Vec3): number {
  const toTarget = sub(target, sat)
  const nadir: Vec3 = [-sat[0], -sat[1], -sat[2]]
  return Math.acos(Math.min(1, Math.max(-1, dot(toTarget, nadir) / (norm(toTarget) * norm(nadir))))) / DEG
}

/**
 * Normalised array factor of an N-element uniform linear array with λ/2 spacing,
 * electronically steered to steerDeg, evaluated at thetaDeg (both from broadside).
 */
export function arrayFactor(n: number, steerDeg: number, thetaDeg: number): number {
  const psi = Math.PI * (Math.sin(thetaDeg * DEG) - Math.sin(steerDeg * DEG))
  const half = psi / 2
  if (Math.abs(Math.sin(half)) < 1e-12) return 1
  return Math.abs(Math.sin(n * half) / (n * Math.sin(half)))
}

/** Half-power (−3 dB) beamwidth in degrees, found numerically around the steering direction. */
export function halfPowerBeamwidthDeg(n: number, steerDeg: number): number {
  const target = Math.SQRT1_2
  const step = 0.01
  let lo = steerDeg
  while (lo > -90 && arrayFactor(n, steerDeg, lo) > target) lo -= step
  let hi = steerDeg
  while (hi < 90 && arrayFactor(n, steerDeg, hi) > target) hi += step
  return hi - lo
}

export function greatCircleKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const a = Math.sin(((lat2 - lat1) * DEG) / 2) ** 2 + Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(((lon2 - lon1) * DEG) / 2) ** 2
  return 2 * MEAN_EARTH_RADIUS * Math.asin(Math.min(1, Math.sqrt(a)))
}

/* ───────── Inter-satellite link graph ───────── */

export type IslParams = {
  maxRangeKm: number // longest usable laser link
  terminalsPerSat: number // optical terminals per satellite (max links)
  grazingAltitudeKm: number // link must clear Earth + this altitude
  candidatesPerSat: number // nearest neighbours considered per satellite
}

/**
 * Builds a degree-limited nearest-neighbour inter-satellite link graph:
 * 1. every satellite proposes links to its k nearest neighbours that are within range and in line of sight;
 * 2. proposals are accepted shortest-first while both ends still have a free optical terminal.
 * positions: flat ECF xyz (km); valid[i] = 1 if satellite i propagated successfully.
 * Returns flat [a0, b0, a1, b1, ...] edge list and the matching link lengths.
 */
export function buildIslGraph(positions: Float64Array, valid: Uint8Array, p: IslParams): { edges: Uint32Array; lengths: Float64Array } {
  const n = valid.length
  const cell = 400 // km; neighbours are searched in expanding shells of cells
  const key = (x: number, y: number, z: number) => ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512)
  const grid = new Map<number, number[]>()
  for (let i = 0; i < n; i++) {
    if (!valid[i]) continue
    const k = key(Math.floor(positions[3 * i] / cell), Math.floor(positions[3 * i + 1] / cell), Math.floor(positions[3 * i + 2] / cell))
    const bucket = grid.get(k)
    if (bucket) bucket.push(i)
    else grid.set(k, [i])
  }

  const minRadius2 = (WGS84_A + p.grazingAltitudeKm) ** 2
  const maxRange2 = p.maxRangeKm ** 2
  const maxShell = Math.ceil(p.maxRangeKm / cell)
  const k = p.candidatesPerSat

  // reusable candidate buffers
  let candJ = new Int32Array(1024)
  let candD2 = new Float64Array(1024)
  let order = new Int32Array(1024)

  const pairA: number[] = []
  const pairB: number[] = []
  const pairD: number[] = []
  const seen = new Set<number>()

  const losClear = (i: number, j: number) => {
    const px = positions[3 * i], py = positions[3 * i + 1], pz = positions[3 * i + 2]
    const dx = positions[3 * j] - px, dy = positions[3 * j + 1] - py, dz = positions[3 * j + 2] - pz
    const dd = dx * dx + dy * dy + dz * dz
    const t = dd === 0 ? 0 : Math.max(0, Math.min(1, -(px * dx + py * dy + pz * dz) / dd))
    const cx = px + t * dx, cy = py + t * dy, cz = pz + t * dz
    return cx * cx + cy * cy + cz * cz >= minRadius2
  }

  for (let i = 0; i < n; i++) {
    if (!valid[i]) continue
    const xi = positions[3 * i], yi = positions[3 * i + 1], zi = positions[3 * i + 2]
    const cx = Math.floor(xi / cell), cy = Math.floor(yi / cell), cz = Math.floor(zi / cell)
    let count = 0
    let accepted = 0
    const chosen: number[] = []
    for (let s = 0; s <= maxShell && accepted < k; s++) {
      for (let dx = -s; dx <= s; dx++)
        for (let dy = -s; dy <= s; dy++)
          for (let dz = -s; dz <= s; dz++) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== s) continue
            const bucket = grid.get(key(cx + dx, cy + dy, cz + dz))
            if (!bucket) continue
            for (const j of bucket) {
              if (j === i) continue
              const ex = positions[3 * j] - xi, ey = positions[3 * j + 1] - yi, ez = positions[3 * j + 2] - zi
              const d2 = ex * ex + ey * ey + ez * ez
              if (d2 > maxRange2) continue
              if (count === candJ.length) {
                const nextJ = new Int32Array(count * 2)
                nextJ.set(candJ)
                candJ = nextJ
                const nextD2 = new Float64Array(count * 2)
                nextD2.set(candD2)
                candD2 = nextD2
                order = new Int32Array(count * 2)
              }
              candJ[count] = j
              candD2[count] = d2
              count++
            }
          }
      // Candidates closer than s·cell are final (anything in an unvisited shell is at least s·cell away).
      // Accept them nearest-first, skipping links blocked by the Earth, until k are chosen.
      const radius2 = s === maxShell ? Infinity : (s * cell) ** 2
      for (let c = 0; c < count; c++) order[c] = c
      const view = order.subarray(0, count)
      view.sort((a, b) => candD2[a] - candD2[b])
      accepted = 0
      chosen.length = 0
      let allFinal = true
      for (let c = 0; c < count && accepted < k; c++) {
        const idx = view[c]
        if (candD2[idx] > radius2) {
          allFinal = false
          break
        }
        if (losClear(i, candJ[idx])) {
          chosen.push(idx)
          accepted++
        }
      }
      // fewer than k accepted → widen the search to the next shell (unless every in-range satellite was seen)
      if (allFinal && s === maxShell) break
    }
    for (const idx of chosen) {
      const j = candJ[idx]
      const a = Math.min(i, j), b = Math.max(i, j)
      const id = a * n + b
      if (seen.has(id)) continue
      seen.add(id)
      pairA.push(a)
      pairB.push(b)
      pairD.push(Math.sqrt(candD2[idx]))
    }
  }

  const idxs = new Int32Array(pairD.length).map((_, x) => x)
  idxs.sort((a, b) => pairD[a] - pairD[b])
  const degree = new Uint16Array(n)
  const edges: number[] = []
  const lengths: number[] = []
  for (const idx of idxs) {
    const a = pairA[idx], b = pairB[idx]
    if (degree[a] >= p.terminalsPerSat || degree[b] >= p.terminalsPerSat) continue
    degree[a]++
    degree[b]++
    edges.push(a, b)
    lengths.push(pairD[idx])
  }
  return { edges: Uint32Array.from(edges), lengths: Float64Array.from(lengths) }
}

/* ───────── Shortest path ───────── */

export type WeightedEdge = { a: number; b: number; w: number }

/** Dijkstra with a binary heap on an undirected graph. Returns node path (src..dst) and total weight, or null. */
export function dijkstra(nodeCount: number, edges: WeightedEdge[], src: number, dst: number): { path: number[]; cost: number } | null {
  const adjStart = new Uint32Array(nodeCount + 1)
  for (const e of edges) {
    adjStart[e.a + 1]++
    adjStart[e.b + 1]++
  }
  for (let i = 0; i < nodeCount; i++) adjStart[i + 1] += adjStart[i]
  const fill = adjStart.slice(0, nodeCount)
  const adjNode = new Uint32Array(edges.length * 2)
  const adjW = new Float64Array(edges.length * 2)
  for (const e of edges) {
    adjNode[fill[e.a]] = e.b
    adjW[fill[e.a]++] = e.w
    adjNode[fill[e.b]] = e.a
    adjW[fill[e.b]++] = e.w
  }

  const dist = new Float64Array(nodeCount).fill(Infinity)
  const prev = new Int32Array(nodeCount).fill(-1)
  const heapN: number[] = []
  const heapD: number[] = []
  const push = (node: number, d: number) => {
    heapN.push(node)
    heapD.push(d)
    let i = heapN.length - 1
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (heapD[parent] <= heapD[i]) break
      ;[heapN[parent], heapN[i]] = [heapN[i], heapN[parent]]
      ;[heapD[parent], heapD[i]] = [heapD[i], heapD[parent]]
      i = parent
    }
  }
  const pop = () => {
    const node = heapN[0]
    const d = heapD[0]
    const lastN = heapN.pop()!
    const lastD = heapD.pop()!
    if (heapN.length) {
      heapN[0] = lastN
      heapD[0] = lastD
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < heapN.length && heapD[l] < heapD[m]) m = l
        if (r < heapN.length && heapD[r] < heapD[m]) m = r
        if (m === i) break
        ;[heapN[m], heapN[i]] = [heapN[i], heapN[m]]
        ;[heapD[m], heapD[i]] = [heapD[i], heapD[m]]
        i = m
      }
    }
    return { node, d }
  }

  dist[src] = 0
  push(src, 0)
  while (heapN.length) {
    const { node, d } = pop()
    if (d > dist[node]) continue
    if (node === dst) break
    for (let k = adjStart[node]; k < adjStart[node + 1]; k++) {
      const next = adjNode[k]
      const nd = d + adjW[k]
      if (nd < dist[next]) {
        dist[next] = nd
        prev[next] = node
        push(next, nd)
      }
    }
  }
  if (!Number.isFinite(dist[dst])) return null
  const path: number[] = []
  for (let v = dst; v !== -1; v = prev[v]) path.push(v)
  path.reverse()
  return { path, cost: dist[dst] }
}

/** Size of the largest connected component (union-find). */
export function largestComponent(n: number, edges: Uint32Array, valid: Uint8Array): number {
  const parent = new Int32Array(n).map((_, i) => i)
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (let e = 0; e < edges.length; e += 2) {
    const a = find(edges[e]), b = find(edges[e + 1])
    if (a !== b) parent[a] = b
  }
  const counts = new Map<number, number>()
  let best = 0
  for (let i = 0; i < n; i++) {
    if (!valid[i]) continue
    const r = find(i)
    const c = (counts.get(r) ?? 0) + 1
    counts.set(r, c)
    if (c > best) best = c
  }
  return best
}
