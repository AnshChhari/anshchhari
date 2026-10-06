import type { OmmRecord } from './omm'

export type GroundPoint = { label: string; lat: number; lon: number }

export type AnalyzerParams = {
  maxRangeKm: number
  terminalsPerSat: number
  grazingAltitudeKm: number
  candidatesPerSat: number
  minElevationDeg: number
  carrierMHz: number
  arrayElements: number
}

export type WorkerRequest =
  | { type: 'init'; records: OmmRecord[] }
  | { type: 'compute'; id: number; timeMs: number; params: AnalyzerParams; src: GroundPoint; dst: GroundPoint }

export type Hop = { kind: 'uplink' | 'isl' | 'downlink'; from: string; to: string; km: number; ms: number }

export type VisibleSat = {
  index: number
  name: string
  elevationDeg: number
  slantKm: number
  rangeRateKmS: number
  dopplerKHz: number
  fsplDb: number
  offNadirDeg: number
}

export type DopplerPoint = { t: number; dopplerKHz: number; elevationDeg: number }

export type ComputeResult = {
  type: 'result'
  id: number
  timeMs: number
  computeMs: number
  // constellation
  total: number
  valid: number
  positions: Float32Array // ECF km, xyz per satellite (0,0,0 when invalid)
  validMask: Uint8Array
  edges: Uint32Array
  linkCount: number
  avgDegree: number
  meanLinkKm: number
  largestComponent: number
  // route
  route: null | {
    nodes: number[] // satellite indices along the path (ground endpoints excluded)
    hops: Hop[]
    pathKm: number
    oneWayMs: number
    fiberKm: number
    fiberOneWayMs: number
  }
  srcVisible: number
  dstVisible: number
  // direct-to-cell at the source
  visible: VisibleSat[]
  serving: null | (VisibleSat & { dopplerRateHzS: number; hpbwDeg: number; curve: DopplerPoint[] })
}

export type WorkerResponse = { type: 'ready'; total: number; epochMin: string; epochMax: string } | ComputeResult | { type: 'error'; message: string }
