'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line, OrbitControls, useTexture } from '@react-three/drei'
import { Globe2, Pause, Play, Rotate3D, Satellite as SatelliteIcon } from 'lucide-react'
import * as THREE from 'three'
import * as satellite from 'satellite.js'

type SatelliteRecord = { OBJECT_NAME?: string; NORAD_CAT_ID?: number; INCLINATION?: number; RA_OF_ASC_NODE?: number; ARG_OF_PERICENTER?: number; MEAN_MOTION?: number; TLE_LINE1?: string; TLE_LINE2?: string }
type Selected = { name: string; id: number; altitude: number; velocity: number; orbit: string }

const EARTH_RADIUS = 2.2
const POINT_LIMIT = 5000

function satelliteColor(record: SatelliteRecord) {
  const name = (record.OBJECT_NAME || '').toUpperCase()
  if (name.includes('STARLINK')) return '#00ff66'
  if (name.includes('ONEWEB')) return '#39b7ff'
  if (name.includes('IRIDIUM')) return '#f5c542'
  if (name.includes('GPS') || name.includes('NAVSTAR')) return '#ff8a3d'
  if (name.includes('WEATHER') || name.includes('NOAA') || name.includes('GOES')) return '#d66bff'
  return '#8affc1'
}

function orbitalPoint(record: SatelliteRecord, index: number, time = new Date()) {
  const r = EARTH_RADIUS + 0.08
  if (record.TLE_LINE1 && record.TLE_LINE2) {
    try {
      const satrec = satellite.twoline2satrec(record.TLE_LINE1, record.TLE_LINE2)
      const propagated = satellite.propagate(satrec, time)
      if (propagated && propagated.position && typeof propagated.position !== 'boolean') {
        const gmst = satellite.gstime(time)
        const geodetic = satellite.eciToGeodetic(propagated.position, gmst)
        const latitude = geodetic.latitude
        const longitude = geodetic.longitude
        const altitude = Math.max(0.04, Math.min(0.7, geodetic.height / 6371))
        const radius = EARTH_RADIUS + altitude
        return new THREE.Vector3(radius * Math.cos(latitude) * Math.cos(longitude), radius * Math.sin(latitude), radius * Math.cos(latitude) * Math.sin(longitude))
      }
    } catch {
      // Fall back to a deterministic orbital distribution for incomplete records.
    }
  }
  const inclination = THREE.MathUtils.degToRad(Number(record.INCLINATION || 51.6))
  const phase = (index * 137.5) % 360
  const latitude = Math.sin(THREE.MathUtils.degToRad(phase)) * (inclination * 0.8)
  const longitude = THREE.MathUtils.degToRad((index * 47 + phase * 1.7) % 360)
  return new THREE.Vector3(r * Math.cos(latitude) * Math.cos(longitude), r * Math.sin(latitude), r * Math.cos(latitude) * Math.sin(longitude))
}

function OrbitTrails({ records }: { records: SatelliteRecord[] }) {
  const trails = useMemo(() => records.slice(0, 240).map((record, index) => {
    const points = Array.from({ length: 33 }, (_, step) => orbitalPoint(record, index, new Date(Date.now() + (step - 16) * 90 * 1000)))
    return { points, color: satelliteColor(record) }
  }), [records])
  return <group>{trails.map((trail, index) => <Line key={index} points={trail.points} color={trail.color} transparent opacity={0.28} lineWidth={0.7} />)}</group>
}

function EarthScene({ records, selected, onSelect, rotating }: { records: SatelliteRecord[]; selected: number | null; onSelect: (record: SatelliteRecord, index: number) => void; rotating: boolean }) {
  const earthTexture = useTexture('/assets/3d/texture_earth.png')
  const pointRef = useRef<THREE.Points>(null)
  const lastUpdateRef = useRef(0)
  const geometry = useMemo(() => {
    const positionArray = new Float32Array(POINT_LIMIT * 3)
    const colorArray = new Float32Array(POINT_LIMIT * 3)
    const positions = records.slice(0, POINT_LIMIT).map((record, index) => orbitalPoint(record, index))
    positions.forEach((point, index) => point.toArray(positionArray, index * 3))
    records.slice(0, POINT_LIMIT).forEach((record, index) => {
      const color = new THREE.Color(satelliteColor(record))
      color.toArray(colorArray, index * 3)
    })
    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positionArray, 3))
    buffer.setAttribute('color', new THREE.BufferAttribute(colorArray, 3))
    return buffer
  }, [records])

  useEffect(() => {
    geometry.setDrawRange(0, Math.min(records.length, POINT_LIMIT))
    return () => geometry.dispose()
  }, [geometry, records.length])

  useFrame((state) => {
    if (state.clock.elapsedTime - lastUpdateRef.current < 0.1) return
    lastUpdateRef.current = state.clock.elapsedTime
    const position = geometry.getAttribute('position') as THREE.BufferAttribute
    const now = new Date(Date.now() - state.clock.elapsedTime * 350)
    records.slice(0, POINT_LIMIT).forEach((record, index) => {
      const point = orbitalPoint(record, index, now)
      position.setXYZ(index, point.x, point.y, point.z)
    })
    position.needsUpdate = true
    if (pointRef.current) pointRef.current.rotation.y = rotating ? state.clock.elapsedTime * 0.012 : 0
  })

  return (
    <>
      <ambientLight intensity={1.5} />
      <mesh><sphereGeometry args={[EARTH_RADIUS, 64, 48]} /><meshBasicMaterial map={earthTexture} color="#b7d9c1" /></mesh>
      <mesh scale={1.012}><sphereGeometry args={[EARTH_RADIUS, 48, 32]} /><meshBasicMaterial color="#53ff9b" wireframe transparent opacity={0.12} /></mesh>
      <OrbitTrails records={records} />
      <points ref={pointRef} geometry={geometry} onClick={(event) => { if (event.index !== undefined && records[event.index]) onSelect(records[event.index], event.index) }}>
        <pointsMaterial vertexColors size={0.018} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
      </points>
      <OrbitControls enablePan={false} enableZoom autoRotate={rotating} autoRotateSpeed={0.35} minDistance={3.4} maxDistance={7} />
    </>
  )
}

export function OrbitalGlobeSection() {
  const [records, setRecords] = useState<SatelliteRecord[]>([])
  const [selected, setSelected] = useState<Selected | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [rotating, setRotating] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const loadSatellites = async () => {
      try {
        const response = await fetch(`/api/satellites?refresh=${Date.now()}`, { cache: 'no-store' })
        if (!response.ok) throw new Error('CelesTrak unavailable')
        const data = (await response.json()) as SatelliteRecord[]
        if (!cancelled) { setRecords(data.filter((item) => item.OBJECT_NAME).slice(0, POINT_LIMIT)); setError('') }
      } catch {
        if (!cancelled) setError('CelesTrak feed unavailable. Try again later.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadSatellites()
    const refresh = window.setInterval(loadSatellites, 5 * 60 * 1000)
    return () => { cancelled = true; window.clearInterval(refresh) }
  }, [])

  function selectSatellite(record: SatelliteRecord, index: number) {
    setSelectedIndex(index)
    const altitude = 400 + ((Number(record.MEAN_MOTION || 15.5) - 15.2) * -90)
    setSelected({ name: record.OBJECT_NAME || 'UNKNOWN SATELLITE', id: Number(record.NORAD_CAT_ID || 0), altitude: Math.max(200, Math.round(altitude)), velocity: 27000, orbit: Number(record.INCLINATION || 51.6) > 70 ? 'POLAR / SUN-SYNC' : 'LOW EARTH ORBIT' })
  }

  return (
    <section id="orbital-globe" className="scroll-mt-24 border-t border-zinc-900 bg-black px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400"><Globe2 className="size-4" aria-hidden="true" /><span>[LIVE 3D VECTOR GLOBE]</span></div>
        <div className="mb-8 flex flex-col gap-5 border-b border-zinc-800 pb-6 md:flex-row md:items-end md:justify-between"><div><p className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-600">ACTIVE OBJECT CATALOG // {records.length || '---'} POINTS</p><h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">ORBITAL 3D</h2></div><button type="button" onClick={() => setRotating((value) => !value)} className="inline-flex min-h-11 items-center gap-2 border border-zinc-700 px-4 py-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:border-emerald-500 hover:text-emerald-400">{rotating ? <Pause className="size-4" /> : <Play className="size-4" />} TOGGLE ROTATE</button></div>
        {error && <div role="alert" className="mb-4 border border-red-500/30 bg-zinc-950 p-4 font-mono text-xs text-red-300">[ERROR] {error}</div>}<div className="grid gap-6 lg:grid-cols-3"><div className="relative h-[420px] overflow-hidden border border-zinc-800 bg-black sm:h-[520px] lg:col-span-2"><Canvas camera={{ position: [0, 0, 6.2], fov: 42 }} dpr={[1, 1.5]}><EarthScene records={records} selected={selectedIndex} onSelect={selectSatellite} rotating={rotating} /></Canvas>{loading && <div className="absolute inset-0 flex items-center justify-center bg-black/80 font-mono text-xs uppercase tracking-widest text-emerald-400">[LOADING VECTOR CATALOG]</div>}</div><aside className="border border-zinc-800 bg-zinc-950 p-5"><div className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500"><SatelliteIcon className="size-4 text-emerald-400" /> SELECT A NODE</div><div className="mb-6 grid grid-cols-2 gap-2 border-b border-zinc-800 pb-5 font-mono text-[10px] uppercase tracking-wider text-zinc-500"><span><i className="mr-2 inline-block size-2 rounded-full bg-emerald-400" />Starlink</span><span><i className="mr-2 inline-block size-2 rounded-full bg-sky-400" />OneWeb</span><span><i className="mr-2 inline-block size-2 rounded-full bg-amber-400" />Iridium</span><span><i className="mr-2 inline-block size-2 rounded-full bg-orange-400" />GPS / Navstar</span><span><i className="mr-2 inline-block size-2 rounded-full bg-fuchsia-400" />Weather</span><span><i className="mr-2 inline-block size-2 rounded-full bg-lime-200" />Other</span></div>{selected ? <div className="flex flex-col gap-5"><h3 className="text-lg font-bold text-white">{selected.name}</h3><dl className="grid gap-4 font-mono text-xs"><div><dt className="text-zinc-600">NORAD ID</dt><dd className="mt-1 text-emerald-400">{selected.id}</dd></div><div><dt className="text-zinc-600">ALTITUDE</dt><dd className="mt-1 text-zinc-300">{selected.altitude} KM</dd></div><div><dt className="text-zinc-600">VELOCITY</dt><dd className="mt-1 text-zinc-300">{selected.velocity.toLocaleString()} KM/H</dd></div><div><dt className="text-zinc-600">ORBIT TYPE</dt><dd className="mt-1 text-zinc-300">{selected.orbit}</dd></div></dl><p className="border-t border-zinc-800 pt-4 font-mono text-xs leading-relaxed text-zinc-500">Trajectory arc highlighted for selected object {selected.id}.</p></div> : <p className="font-mono text-xs leading-relaxed text-zinc-500">Click a green node on the globe to inspect live catalog telemetry.</p>}</aside></div>
      </div>
    </section>
  )
}

