'use client'

import { useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land from 'world-atlas/land-110m.json'
import { geodeticToEcf } from '@/lib/mesh/physics.ts'
import type { GroundPoint } from '@/lib/mesh/types.ts'

// Scene units: 1 unit = 1000 km, Earth-fixed frame. ECF (x, y, z) → three.js (x, z, −y) so +Z (north) is up.
const KM = 1 / 1000
const EARTH_R = 6.371
const toScene = (x: number, y: number, z: number): [number, number, number] => [x * KM, z * KM, -y * KM]

function lonLatToScene(lon: number, lat: number, r: number): [number, number, number] {
  const la = (lat * Math.PI) / 180
  const lo = (lon * Math.PI) / 180
  return toScene(r * 1000 * Math.cos(la) * Math.cos(lo), r * 1000 * Math.cos(la) * Math.sin(lo), r * 1000 * Math.sin(la))
}

function useCoastlines() {
  return useMemo(() => {
    const topo = land as unknown as Topology<{ land: GeometryCollection }>
    const lines = mesh(topo, topo.objects.land).coordinates
    const pts: number[] = []
    for (const line of lines) {
      for (let i = 0; i < line.length - 1; i++) {
        pts.push(...lonLatToScene(line[i][0], line[i][1], EARTH_R + 0.004), ...lonLatToScene(line[i + 1][0], line[i + 1][1], EARTH_R + 0.004))
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return geometry
  }, [])
}

function useGraticule() {
  return useMemo(() => {
    const pts: number[] = []
    for (let lat = -60; lat <= 60; lat += 30)
      for (let lon = -180; lon < 180; lon += 3) pts.push(...lonLatToScene(lon, lat, EARTH_R + 0.002), ...lonLatToScene(lon + 3, lat, EARTH_R + 0.002))
    for (let lon = -180; lon < 180; lon += 30)
      for (let lat = -90; lat < 90; lat += 3) pts.push(...lonLatToScene(lon, lat, EARTH_R + 0.002), ...lonLatToScene(lon, lat + 3, EARTH_R + 0.002))
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return geometry
  }, [])
}

export type GlobeData = {
  positions: Float32Array
  validMask: Uint8Array
  edges: Uint32Array
  routeNodes: number[] | null
}

function Satellites({ data }: { data: GlobeData }) {
  const geometry = useMemo(() => {
    const n = data.validMask.length
    const out = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      if (!data.validMask[i]) continue // stays at the origin, hidden inside the Earth
      out.set(toScene(data.positions[3 * i], data.positions[3 * i + 1], data.positions[3 * i + 2]), 3 * i)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(out, 3))
    return g
  }, [data])
  useEffect(() => () => geometry.dispose(), [geometry]) // free the previous frame's GPU buffer
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#b99667" size={0.055} sizeAttenuation />
    </points>
  )
}

function Links({ data }: { data: GlobeData }) {
  const geometry = useMemo(() => {
    const out = new Float32Array(data.edges.length * 3)
    for (let k = 0; k < data.edges.length; k++) {
      const i = data.edges[k]
      out.set(toScene(data.positions[3 * i], data.positions[3 * i + 1], data.positions[3 * i + 2]), 3 * k)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(out, 3))
    return g
  }, [data])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#95624b" transparent opacity={0.28} />
    </lineSegments>
  )
}

function GroundMarker({ point, color }: { point: GroundPoint; color: string }) {
  const ecf = geodeticToEcf(point.lat, point.lon, 0)
  const pos = toScene(ecf[0] * 1.004, ecf[1] * 1.004, ecf[2] * 1.004)
  return (
    <mesh position={pos}>
      <sphereGeometry args={[0.11, 16, 16]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

function Route({ data, src, dst }: { data: GlobeData; src: GroundPoint; dst: GroundPoint }) {
  if (!data.routeNodes?.length) return null
  const s = geodeticToEcf(src.lat, src.lon, 0)
  const d = geodeticToEcf(dst.lat, dst.lon, 0)
  const points: [number, number, number][] = [
    toScene(s[0], s[1], s[2]),
    ...data.routeNodes.map((i) => toScene(data.positions[3 * i], data.positions[3 * i + 1], data.positions[3 * i + 2])),
    toScene(d[0], d[1], d[2]),
  ]
  return (
    <>
      <Line points={points} color="#95624b" lineWidth={3.5} />
      {data.routeNodes.map((i) => (
        <mesh key={i} position={toScene(data.positions[3 * i], data.positions[3 * i + 1], data.positions[3 * i + 2])}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshBasicMaterial color="#f7f0df" />
        </mesh>
      ))}
    </>
  )
}

export default function Globe({ data, src, dst, showLinks, autoRotate }: { data: GlobeData | null; src: GroundPoint; dst: GroundPoint; showLinks: boolean; autoRotate: boolean }) {
  const coast = useCoastlines()
  const graticule = useGraticule()
  return (
    <Canvas camera={{ position: [0, 9, 19], fov: 45, near: 0.1, far: 200 }} dpr={[1, 2]} gl={{ antialias: true }}>
      <color attach="background" args={['#f7f0df']} />
      <mesh>
        <sphereGeometry args={[EARTH_R, 64, 64]} />
        <meshBasicMaterial color="#e9dec3" />
      </mesh>
      <lineSegments geometry={graticule}>
        <lineBasicMaterial color="#b99667" />
      </lineSegments>
      <lineSegments geometry={coast}>
        <lineBasicMaterial color="#30291f" />
      </lineSegments>
      {data && <Satellites data={data} />}
      {data && showLinks && <Links data={data} />}
      {data && <Route data={data} src={src} dst={dst} />}
      <GroundMarker point={src} color="#95624b" />
      <GroundMarker point={dst} color="#9f8c6f" />
      <OrbitControls enablePan={false} minDistance={8} maxDistance={45} autoRotate={autoRotate} autoRotateSpeed={0.35} enableDamping />
    </Canvas>
  )
}
