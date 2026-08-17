'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { LocateFixed, Radar, RefreshCw, Satellite, Search } from 'lucide-react'
import * as satellite from 'satellite.js'

type Pass = { start: Date; peak: Date; end: Date; maxElevation: number; startAzimuth: number; endAzimuth: number }

const cities: Record<string, [number, number]> = {
  Delhi: [28.6139, 77.209], Mumbai: [19.076, 72.8777], Bengaluru: [12.9716, 77.5946], Bhopal: [23.2599, 77.4126], London: [51.5072, -0.1276], 'New York': [40.7128, -74.006],
}

function formatIST(date: Date) {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).format(date) + ' IST'
}
function bearingName(degrees: number) {
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8]
}
function buildPasses(lines: string[], lat: number, lon: number): Pass[] {
  const now = new Date(); const observer = satellite.geodeticToEcf({ latitude: lat * Math.PI / 180, longitude: lon * Math.PI / 180, height: 0 }); const out: Pass[] = []
  for (let i = 0; i < lines.length; i += 3) {
    if (!lines[i + 2]) continue
    const satrec = satellite.twoline2satrec(lines[i + 1], lines[i + 2])
    for (let minute = 0; minute < 1440; minute += 2) {
      const t = new Date(now.getTime() + minute * 60000); const pv = satellite.propagate(satrec, t); if (!pv.position || typeof pv.position === 'boolean') continue
      const gmst = satellite.gstime(t); const look = satellite.ecfToLookAngles(observer, satellite.eciToEcf(pv.position, gmst)); const elevation = look.elevation * 180 / Math.PI
      if (elevation > 10) {
        const start = t; let peak = t; let max = elevation; let end = t
        for (let j = minute + 2; j < Math.min(minute + 30, 1440); j += 2) { const tt = new Date(now.getTime() + j * 60000); const pp = satellite.propagate(satrec, tt); if (!pp.position || typeof pp.position === 'boolean') break; const ll = satellite.ecfToLookAngles(observer, satellite.eciToEcf(pp.position, satellite.gstime(tt))); const el = ll.elevation * 180 / Math.PI; if (el <= 0) { end = tt; break } if (el > max) { max = el; peak = tt } end = tt }
        out.push({ start, peak, end, maxElevation: Math.round(max), startAzimuth: Math.round(look.azimuth * 180 / Math.PI), endAzimuth: Math.round((look.azimuth * 180 / Math.PI + 180) % 360) }); break
      }
    }
    if (out.length >= 6) break
  }
  return out
}

export function StarlinkTracker() {
  const [coords, setCoords] = useState<[number, number]>([28.6139, 77.209]); const [city, setCity] = useState('Delhi'); const [passes, setPasses] = useState<Pass[]>([]); const [loading, setLoading] = useState(false); const [error, setError] = useState(''); const [now, setNow] = useState(new Date()); const [manualLat, setManualLat] = useState('28.6139'); const [manualLon, setManualLon] = useState('77.209')
  const load = async () => { setLoading(true); setError(''); try { const res = await fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=tle'); if (!res.ok) throw new Error('Orbital feed unavailable'); const text = await res.text(); setPasses(buildPasses(text.trim().split(/\r?\n/), coords[0], coords[1])) } catch { setError('Could not reach the orbital feed. Try refreshing in a moment.') } finally { setLoading(false) } }
  useEffect(() => { load(); const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer) }, [coords])
  const next = useMemo(() => passes.find((p) => p.start.getTime() > now.getTime()), [passes, now]); const countdown = next ? Math.max(0, next.start.getTime() - now.getTime()) : 0
  const countdownText = `${String(Math.floor(countdown / 3600000)).padStart(2, '0')}:${String(Math.floor(countdown / 60000) % 60).padStart(2, '0')}:${String(Math.floor(countdown / 1000) % 60).padStart(2, '0')}`
  const setLocation = (lat: number, lon: number, name: string) => { setCoords([lat, lon]); setManualLat(String(lat)); setManualLon(String(lon)); setCity(name) }
  const detect = () => navigator.geolocation?.getCurrentPosition((p) => setLocation(p.coords.latitude, p.coords.longitude, 'My Location'), () => setError('Location permission was not granted. Enter coordinates manually.'))
  return <section id="starlink" className="border-t border-white/10 bg-black px-4 py-16 md:px-6 md:py-24"><div className="mx-auto max-w-6xl"><div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400"><Radar className="h-4 w-4" /> [Orbital Tracker]</div><h2 className="text-balance text-3xl font-bold tracking-tight text-white md:text-5xl">STARLINK OVERHEAD // PASS PREDICTOR</h2></div><div className="border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-emerald-300"><span className="text-white/50">T-MINUS </span>{countdownText}</div></div>
    <div className="mb-8 grid gap-3 border border-zinc-800 bg-zinc-950 p-4 md:grid-cols-[1fr_1fr_auto_auto]"><select value={city} onChange={(e) => { const c = cities[e.target.value]; if (c) setLocation(c[0], c[1], e.target.value) }} className="bg-black px-3 py-2 font-mono text-sm text-white outline-none ring-1 ring-zinc-800 focus:ring-emerald-500/50"><option value="">Select city</option>{Object.keys(cities).map((c) => <option key={c}>{c}</option>)}</select><div className="flex gap-2"><input aria-label="Latitude" value={manualLat} onChange={(e) => setManualLat(e.target.value)} className="min-w-0 flex-1 bg-black px-3 py-2 font-mono text-sm text-white ring-1 ring-zinc-800 outline-none focus:ring-emerald-500/50" placeholder="Latitude" /><input aria-label="Longitude" value={manualLon} onChange={(e) => setManualLon(e.target.value)} className="min-w-0 flex-1 bg-black px-3 py-2 font-mono text-sm text-white ring-1 ring-zinc-800 outline-none focus:ring-emerald-500/50" placeholder="Longitude" /></div><button onClick={() => { const lat = Number(manualLat), lon = Number(manualLon); if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) setLocation(lat, lon, 'Manual') }} className="inline-flex items-center justify-center gap-2 border border-emerald-500/50 px-4 py-2 font-mono text-xs uppercase tracking-widest text-emerald-300 hover:bg-emerald-500/10"><Search className="h-4 w-4" /> Use Coordinates</button><button onClick={detect} className="inline-flex items-center justify-center gap-2 border border-zinc-700 px-4 py-2 font-mono text-xs uppercase tracking-widest text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300"><LocateFixed className="h-4 w-4" /> Detect My Location</button></div>
    <p className="mb-6 font-mono text-xs text-white/45">Observer: {coords[0].toFixed(4)}°, {coords[1].toFixed(4)}° · Times shown in Asia/Kolkata</p>{error && <p className="mb-6 border border-red-500/30 bg-red-500/5 p-3 font-mono text-xs text-red-300">{error}</p>}{loading ? <div className="py-16 text-center font-mono text-sm text-emerald-400">Scanning Starlink orbital catalog...</div> : passes.length === 0 ? <div className="border border-zinc-800 bg-zinc-950 p-8 text-center font-mono text-sm text-white/50">No visible passes found in the next 24 hours.</div> : <div className="grid gap-4 md:grid-cols-2">{passes.map((pass, index) => { const rating = pass.maxElevation >= 45 ? 'Good Visibility' : pass.maxElevation >= 25 ? 'Average' : 'Low'; return <motion.article key={`${pass.start.toISOString()}-${index}`} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} className="border border-zinc-800 bg-zinc-950 p-5 transition-colors hover:border-emerald-500/50"><div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2 font-mono text-xs text-white/50"><Satellite className="h-4 w-4 text-emerald-400" /> STARLINK PASS {String(index + 1).padStart(2, '0')}</div><span className={`px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${rating === 'Good Visibility' ? 'bg-emerald-500/15 text-emerald-300' : rating === 'Average' ? 'bg-amber-500/15 text-amber-300' : 'bg-zinc-800 text-zinc-400'}`}>{rating}</span></div><div className="grid gap-4 sm:grid-cols-2"><div><p className="mb-1 font-mono text-[10px] uppercase text-white/40">Start</p><p className="font-mono text-sm text-emerald-400">{formatIST(pass.start)}</p></div><div><p className="mb-1 font-mono text-[10px] uppercase text-white/40">Peak</p><p className="font-mono text-sm text-emerald-400">{formatIST(pass.peak)}</p></div><div><p className="mb-1 font-mono text-[10px] uppercase text-white/40">Trajectory</p><p className="font-mono text-sm text-white/80">Rises {bearingName(pass.startAzimuth)} ({pass.startAzimuth}°) → Sets {bearingName(pass.endAzimuth)} ({pass.endAzimuth}°)</p></div><div><p className="mb-1 font-mono text-[10px] uppercase text-white/40">Elevation / Duration</p><p className="font-mono text-sm text-white/80">{pass.maxElevation}° above horizon · {Math.max(1, Math.round((pass.end.getTime() - pass.start.getTime()) / 60000))} min</p></div></div></motion.article>})}</div>}<button onClick={load} className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/50 hover:text-emerald-400"><RefreshCw className="h-4 w-4" /> Refresh orbital data</button></div></section>
}
