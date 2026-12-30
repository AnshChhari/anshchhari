'use client'

import { useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { useTheme } from 'next-themes'
import { Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land from 'world-atlas/land-110m.json'
import { geodeticToEcf } from '@/lib/mesh/physics.ts'
import type { GroundPoint } from '@/lib/mesh/types.ts'

// Two instrument skins: night-watch (phosphor on deep space) and daylight paper log.
const GLOBE_SKINS = {
  dark: { bg: '#040a07', earth: '#0a1510', graticule: '#1d4635', coast: '#7dffb2', coastOpacity: 0.85, sat: '#8ff5c0', link: '#3fd68f', linkOpacity: 0.22, route: '#ffb45c', node: '#fff1d9', src: '#ffb45c', dst: '#7ab6ff' },
  light: { bg: '#f1eee0', earth: '#e2e0cf', graticule: '#b4b09a', coast: '#10160f', coastOpacity: 0.9, sat: '#1a7a4b', link: '#1a7a4b', linkOpacity: 0.24, route: '#b2601b', node: '#10160f', src: '#b2601b', dst: '#2c5f8f' },
} as const
type GlobeSkin = (typeof GLOBE_SKINS)[keyof typeof GLOBE_SKINS]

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

function Satellites({ data, color }: { data: GlobeData; color: string }) {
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
      <pointsMaterial color={color} size={0.055} sizeAttenuation />
    </points>
  )
}

function Links({ data, color, opacity }: { data: GlobeData; color: string; opacity: number }) {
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
      <lineBasicMaterial color={color} transparent opacity={opacity} />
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

function Route({ data, src, dst, skin }: { data: GlobeData; src: GroundPoint; dst: GroundPoint; skin: GlobeSkin }) {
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
      <Line points={points} color={skin.route} lineWidth={3.5} />
      {data.routeNodes.map((i) => (
        <mesh key={i} position={toScene(data.positions[3 * i], data.positions[3 * i + 1], data.positions[3 * i + 2])}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshBasicMaterial color={skin.node} />
        </mesh>
      ))}
    </>
  )
}

export default function Globe({ data, src, dst, showLinks, autoRotate }: { data: GlobeData | null; src: GroundPoint; dst: GroundPoint; showLinks: boolean; autoRotate: boolean }) {
  const coast = useCoastlines()
  const graticule = useGraticule()
  const { resolvedTheme } = useTheme()
  const mode = resolvedTheme === 'light' ? 'light' : 'dark'
  const skin = GLOBE_SKINS[mode]
  return (
    <Canvas key={mode} camera={{ position: [0, 9, 19], fov: 45, near: 0.1, far: 200 }} dpr={[1, 2]} gl={{ antialias: true }}>
      <color attach="background" args={[skin.bg]} />
      <mesh>
        <sphereGeometry args={[EARTH_R, 64, 64]} />
        <meshBasicMaterial color={skin.earth} />
      </mesh>
      <lineSegments geometry={graticule}>
        <lineBasicMaterial color={skin.graticule} />
      </lineSegments>
      <lineSegments geometry={coast}>
        <lineBasicMaterial color={skin.coast} transparent opacity={skin.coastOpacity} />
      </lineSegments>
      {data && <Satellites data={data} color={skin.sat} />}
      {data && showLinks && <Links data={data} color={skin.link} opacity={skin.linkOpacity} />}
      {data && <Route data={data} src={src} dst={dst} skin={skin} />}
      <GroundMarker point={src} color={skin.src} />
      <GroundMarker point={dst} color={skin.dst} />
      <OrbitControls enablePan={false} minDistance={8} maxDistance={45} autoRotate={autoRotate} autoRotateSpeed={0.35} enableDamping />
    </Canvas>
  )
}
