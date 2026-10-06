// The analyzer pipeline for one instant: SGP4 propagation → laser mesh → ground access → routing → direct-to-cell RF.
// Runs inside a Web Worker in the browser (mesh.worker.ts) and directly in Node for verification.

import { eciToEcf, gstime, json2satrec, propagate, type SatRec } from 'satellite.js'
import type { OmmRecord } from './omm.ts'
import {
  buildIslGraph, C_KM_S, dijkstra, dopplerShiftHz, elevationDeg, FIBER_GROUP_INDEX, fsplDb, geodeticToEcf, greatCircleKm,
  halfPowerBeamwidthDeg, largestComponent, MAX_ALTITUDE_KM, MIN_ALTITUDE_KM, norm, OMEGA_EARTH, offNadirDeg, rangeRate, sub, upVector, WGS84_A,
  type Vec3, type WeightedEdge,
} from './physics.ts'
import type { AnalyzerParams, ComputeResult, DopplerPoint, GroundPoint, Hop, VisibleSat } from './types.ts'

export function createEngine(records: OmmRecord[]) {
  const satrecs: SatRec[] = []
  const names: string[] = []
  const epochs: number[] = []
  for (const record of records) {
    try {
      // OmmRecord carries exactly the CelesTrak fields json2satrec reads.
      const satrec = json2satrec(record as unknown as Parameters<typeof json2satrec>[0])
      if (satrec.error) continue
      satrecs.push(satrec)
      names.push(String(record.OBJECT_NAME))
      epochs.push(Date.parse(String(record.EPOCH).endsWith('Z') ? String(record.EPOCH) : `${record.EPOCH}Z`))
    } catch {
      // malformed element set — skip it
    }
  }
  const n = satrecs.length
  const pos = new Float64Array(3 * n)
  const vel = new Float64Array(3 * n)
  const valid = new Uint8Array(n)

  /** ECF position (km) and Earth-relative ECF velocity (km/s) of one satellite, or null. */
  function stateAt(i: number, date: Date): { p: Vec3; v: Vec3 } | null {
    const pv = propagate(satrecs[i], date)
    if (!pv || typeof pv.position !== 'object' || !Number.isFinite(pv.position.x)) return null
    const g = gstime(date)
    const p = eciToEcf(pv.position, g)
    const v = eciToEcf(pv.velocity, g)
    const alt = Math.hypot(p.x, p.y, p.z) - WGS84_A
    if (alt < MIN_ALTITUDE_KM || alt > MAX_ALTITUDE_KM) return null
    // v_ecf = R·v_eci − ω × r_ecf
    return { p: [p.x, p.y, p.z], v: [v.x + OMEGA_EARTH * p.y, v.y - OMEGA_EARTH * p.x, v.z] }
  }

  function compute(id: number, timeMs: number, params: AnalyzerParams, src: GroundPoint, dst: GroundPoint): ComputeResult {
    const started = performance.now()
    const date = new Date(timeMs)

    let validCount = 0
    for (let i = 0; i < n; i++) {
      const s = stateAt(i, date)
      if (!s) {
        valid[i] = 0
        pos[3 * i] = pos[3 * i + 1] = pos[3 * i + 2] = 0
        continue
      }
      valid[i] = 1
      validCount++
      pos.set(s.p, 3 * i)
      vel.set(s.v, 3 * i)
    }

    const graph = buildIslGraph(pos, valid, params)
    const linkCount = graph.lengths.length
    const meanLinkKm = linkCount ? graph.lengths.reduce((a, b) => a + b, 0) / linkCount : 0

    // ground access
    const satPos = (i: number): Vec3 => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]]
    const srcEcf = geodeticToEcf(src.lat, src.lon, 0)
    const dstEcf = geodeticToEcf(dst.lat, dst.lon, 0)
    const srcUp = upVector(src.lat, src.lon)
    const dstUp = upVector(dst.lat, dst.lon)
    const srcVis: { i: number; el: number }[] = []
    const dstVis: { i: number; el: number }[] = []
    for (let i = 0; i < n; i++) {
      if (!valid[i]) continue
      const p = satPos(i)
      const es = elevationDeg(srcEcf, srcUp, p)
      if (es >= params.minElevationDeg) srcVis.push({ i, el: es })
      const ed = elevationDeg(dstEcf, dstUp, p)
      if (ed >= params.minElevationDeg) dstVis.push({ i, el: ed })
    }

    // routing graph: satellites 0..n-1, source ground node n, destination ground node n+1; weights in km
    const weighted: WeightedEdge[] = []
    for (let k = 0; k < linkCount; k++) weighted.push({ a: graph.edges[2 * k], b: graph.edges[2 * k + 1], w: graph.lengths[k] })
    for (const { i } of srcVis) weighted.push({ a: n, b: i, w: norm(sub(satPos(i), srcEcf)) })
    for (const { i } of dstVis) weighted.push({ a: n + 1, b: i, w: norm(sub(satPos(i), dstEcf)) })
    const best = dijkstra(n + 2, weighted, n, n + 1)

    const label = (node: number) => (node === n ? src.label : node === n + 1 ? dst.label : names[node])
    const fiberKm = greatCircleKm(src.lat, src.lon, dst.lat, dst.lon)
    let route: ComputeResult['route'] = null
    if (best) {
      const hops: Hop[] = []
      for (let k = 0; k < best.path.length - 1; k++) {
        const a = best.path[k]
        const b = best.path[k + 1]
        const pa = a >= n ? (a === n ? srcEcf : dstEcf) : satPos(a)
        const pb = b >= n ? (b === n ? srcEcf : dstEcf) : satPos(b)
        const km = norm(sub(pa, pb))
        hops.push({ kind: a === n ? 'uplink' : b === n + 1 ? 'downlink' : 'isl', from: label(a), to: label(b), km, ms: (km / C_KM_S) * 1000 })
      }
      route = {
        nodes: best.path.slice(1, -1),
        hops,
        pathKm: best.cost,
        oneWayMs: (best.cost / C_KM_S) * 1000,
        fiberKm,
        fiberOneWayMs: ((fiberKm * FIBER_GROUP_INDEX) / C_KM_S) * 1000,
      }
    }

    // direct-to-cell view from a handset at the source point
    const carrierHz = params.carrierMHz * 1e6
    const describe = (i: number, el: number, p: Vec3, v: Vec3): VisibleSat => {
      const slantKm = norm(sub(p, srcEcf))
      const rr = rangeRate(srcEcf, p, v)
      return {
        index: i,
        name: names[i],
        elevationDeg: el,
        slantKm,
        rangeRateKmS: rr,
        dopplerKHz: dopplerShiftHz(carrierHz, rr) / 1e3,
        fsplDb: fsplDb(slantKm, params.carrierMHz),
        offNadirDeg: offNadirDeg(p, srcEcf),
      }
    }
    const visible = srcVis
      .map(({ i, el }) => describe(i, el, satPos(i), [vel[3 * i], vel[3 * i + 1], vel[3 * i + 2]]))
      .sort((a, b) => b.elevationDeg - a.elevationDeg)

    let serving: ComputeResult['serving'] = null
    const servingIndex = route?.nodes[0] ?? visible[0]?.index
    if (servingIndex !== undefined) {
      const now = visible.find((s) => s.index === servingIndex)!
      const dopplerAt = (dt: number) => {
        const s = stateAt(servingIndex, new Date(timeMs + dt * 1000))
        return s ? dopplerShiftHz(carrierHz, rangeRate(srcEcf, s.p, s.v)) : NaN
      }
      const curve: DopplerPoint[] = []
      for (let dt = -300; dt <= 300; dt += 10) {
        const s = stateAt(servingIndex, new Date(timeMs + dt * 1000))
        if (!s) continue
        curve.push({ t: dt, dopplerKHz: dopplerShiftHz(carrierHz, rangeRate(srcEcf, s.p, s.v)) / 1e3, elevationDeg: elevationDeg(srcEcf, srcUp, s.p) })
      }
      serving = {
        ...now,
        dopplerRateHzS: (dopplerAt(1) - dopplerAt(-1)) / 2,
        hpbwDeg: halfPowerBeamwidthDeg(params.arrayElements, now.offNadirDeg),
        curve,
      }
    }

    return {
      type: 'result',
      id,
      timeMs,
      computeMs: performance.now() - started,
      total: n,
      valid: validCount,
      positions: Float32Array.from(pos),
      validMask: Uint8Array.from(valid),
      edges: graph.edges,
      linkCount,
      avgDegree: validCount ? (2 * linkCount) / validCount : 0,
      meanLinkKm,
      largestComponent: largestComponent(n, graph.edges, valid),
      route,
      srcVisible: srcVis.length,
      dstVisible: dstVis.length,
      // top 12 by elevation, plus the serving satellite if it is lower than those
      visible: serving && !visible.slice(0, 12).some((v) => v.index === serving!.index) ? [...visible.slice(0, 12), visible.find((v) => v.index === serving!.index)!] : visible.slice(0, 12),
      serving,
    }
  }

  const sortedEpochs = epochs.filter(Number.isFinite).sort((a, b) => a - b)
  return {
    total: n,
    epochMin: new Date(sortedEpochs[0]).toISOString(),
    epochMax: new Date(sortedEpochs[sortedEpochs.length - 1]).toISOString(),
    compute,
  }
}
