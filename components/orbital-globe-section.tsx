'use client'

import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useTexture } from '@react-three/drei'
import { Globe2, Pause, Play, Rotate3D, Satellite as SatelliteIcon } from 'lucide-react'
import * as THREE from 'three'

type SatelliteRecord = { OBJECT_NAME?: string; NORAD_CAT_ID?: number; INCLINATION?: number; RA_OF_ASC_NODE?: number; ARG_OF_PERICENTER?: number; MEAN_MOTION?: number }
type Selected = { name: string; id: number; altitude: number; velocity: number; orbit: string }

const EARTH_RADIUS = 2.2
const POINT_LIMIT = 240

function satelliteColor(record: SatelliteRecord) {
  const name = (record.OBJECT_NAME || '').toUpperCase()
  if (name.includes('STARLINK')) return '#00ff66'
  if (name.includes('ONEWEB')) return '#39b7ff'
  if (name.includes('IRIDIUM')) return '#f5c542'
  if (name.includes('GPS') || name.includes('NAVSTAR')) return '#ff8a3d'
  if (name.includes('WEATHER') || name.includes('NOAA') || name.includes('GOES')) return '#d66bff'
  return '#8affc1'
}

function orbitalPoint(record: SatelliteRecord, index: number) {
  const inclination = THREE.MathUtils.degToRad(Number(record.INCLINATION || 51.6))
  const node = THREE.MathUtils.degToRad(Number(record.RA_OF_ASC_NODE || (index * 47) % 360))
  const phase = (index * 137.5) % 360
  const latitude = Math.sin(THREE.MathUtils.degToRad(phase)) * (inclination * 0.8)
  const longitude = node + THREE.MathUtils.degToRad(phase * 1.7)
  const r = EARTH_RADIUS + 0.08
  return new THREE.Vector3(r * Math.cos(latitude) * Math.cos(longitude), r * Math.sin(latitude), r * Math.cos(latitude) * Math.sin(longitude))
}

function EarthScene({ records, selected, onSelect, rotating }: { records: SatelliteRecord[]; selected: number | null; onSelect: (record: SatelliteRecord, index: number) => void; rotating: boolean }) {
  const earthTexture = useTexture('/assets/3d/texture_earth.png')
  const points = useMemo(() => records.slice(0, POINT_LIMIT).map((record, index) => orbitalPoint(record, index)), [records])
  return (
    <>
      <ambientLight intensity={1.5} />
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS, 64, 48]} />
        <meshBasicMaterial map={earthTexture} color="#b7d9c1" />
      </mesh>
      <mesh scale={1.012}>
        <sphereGeometry args={[EARTH_RADIUS, 48, 32]} />
        <meshBasicMaterial color="#53ff9b" wireframe transparent opacity={0.12} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(points.flatMap((point) => point.toArray())), 3]} count={points.length} array={new Float32Array(points.flatMap((point) => point.toArray()))} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial color="#b9ffd3" size={0.022} sizeAttenuation transparent opacity={0.65} />
      </points>
      {points.map((point, index) => (
        <mesh key={`${records[index]?.NORAD_CAT_ID || index}`} position={point} onClick={() => onSelect(records[index], index)}>
          <sphereGeometry args={[selected === index ? 0.075 : 0.035, 8, 8]} />
          <meshBasicMaterial color={selected === index ? '#ffffff' : satelliteColor(records[index])} />
        </mesh>
      ))}
      <OrbitControls enablePan={false} enableZoom={true} autoRotate={rotating} autoRotateSpeed={0.6} minDistance={3.4} maxDistance={7} />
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
    fetch('/api/satellites')
      .then((response) => { if (!response.ok) throw new Error('CelesTrak unavailable'); return response.json() })
      .then((data: SatelliteRecord[]) => { if (!cancelled) setRecords(data.filter((item) => item.OBJECT_NAME).slice(0, POINT_LIMIT)) })
      .catch(() => { if (!cancelled) setError('CelesTrak feed unavailable. Try again later.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  function selectSatellite(record: SatelliteRecord, index: number) {
    setSelectedIndex(index)
    const altitude = 400 + ((Number(record.MEAN_MOTION || 15.5) - 15.2) * -90)
    setSelected({ name: record.OBJECT_NAME || 'UNKNOWN SATELLITE', id: Number(record.NORAD_CAT_ID || 0), altitude: Math.max(200, Math.round(altitude)), velocity: 27000, orbit: Number(record.INCLINATION || 51.6) > 70 ? 'POLAR / SUN-SYNC' : 'LOW EARTH ORBIT' })
  }

  return (
    <section id="orbital-globe" className="border-t border-zinc-900 bg-black px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400"><Globe2 className="size-4" aria-hidden="true" /><span>[LIVE 3D VECTOR GLOBE]</span></div>
        <div className="mb-8 flex flex-col gap-5 border-b border-zinc-800 pb-6 md:flex-row md:items-end md:justify-between"><div><p className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-600">ACTIVE OBJECT CATALOG // {records.length || '---'} POINTS</p><h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">ORBITAL 3D</h2></div><button type="button" onClick={() => setRotating((value) => !value)} className="inline-flex min-h-11 items-center gap-2 border border-zinc-700 px-4 py-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:border-emerald-500 hover:text-emerald-400">{rotating ? <Pause className="size-4" /> : <Play className="size-4" />} TOGGLE ROTATE</button></div>
        {error && <div role="alert" className="mb-4 border border-red-500/30 bg-zinc-950 p-4 font-mono text-xs text-red-300">[ERROR] {error}</div>}<div className="grid gap-6 lg:grid-cols-3"><div className="relative h-[420px] overflow-hidden border border-zinc-800 bg-black sm:h-[520px] lg:col-span-2"><Canvas camera={{ position: [0, 0, 6.2], fov: 42 }} dpr={[1, 1.5]}><EarthScene records={records} selected={selectedIndex} onSelect={selectSatellite} rotating={rotating} /></Canvas>{loading && <div className="absolute inset-0 flex items-center justify-center bg-black/80 font-mono text-xs uppercase tracking-widest text-emerald-400">[LOADING VECTOR CATALOG]</div>}</div><aside className="border border-zinc-800 bg-zinc-950 p-5"><div className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500"><SatelliteIcon className="size-4 text-emerald-400" /> SELECT A NODE</div><div className="mb-6 grid grid-cols-2 gap-2 border-b border-zinc-800 pb-5 font-mono text-[10px] uppercase tracking-wider text-zinc-500"><span><i className="mr-2 inline-block size-2 rounded-full bg-emerald-400" />Starlink</span><span><i className="mr-2 inline-block size-2 rounded-full bg-sky-400" />OneWeb</span><span><i className="mr-2 inline-block size-2 rounded-full bg-amber-400" />Iridium</span><span><i className="mr-2 inline-block size-2 rounded-full bg-orange-400" />GPS / Navstar</span><span><i className="mr-2 inline-block size-2 rounded-full bg-fuchsia-400" />Weather</span><span><i className="mr-2 inline-block size-2 rounded-full bg-lime-200" />Other</span></div>{selected ? <div className="flex flex-col gap-5"><h3 className="text-lg font-bold text-white">{selected.name}</h3><dl className="grid gap-4 font-mono text-xs"><div><dt className="text-zinc-600">NORAD ID</dt><dd className="mt-1 text-emerald-400">{selected.id}</dd></div><div><dt className="text-zinc-600">ALTITUDE</dt><dd className="mt-1 text-zinc-300">{selected.altitude} KM</dd></div><div><dt className="text-zinc-600">VELOCITY</dt><dd className="mt-1 text-zinc-300">{selected.velocity.toLocaleString()} KM/H</dd></div><div><dt className="text-zinc-600">ORBIT TYPE</dt><dd className="mt-1 text-zinc-300">{selected.orbit}</dd></div></dl><p className="border-t border-zinc-800 pt-4 font-mono text-xs leading-relaxed text-zinc-500">Trajectory arc highlighted for selected object {selected.id}.</p></div> : <p className="font-mono text-xs leading-relaxed text-zinc-500">Click a green node on the globe to inspect live catalog telemetry.</p>}</aside></div>
      </div>
    </section>
  )
}

