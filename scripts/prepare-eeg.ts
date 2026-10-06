// Converts PhysioNet EEG Motor Movement/Imagery recordings (EDF+) into compact files for the /brain page.
//
//   node scripts/prepare-eeg.ts <dir-with-S001Rxx.edf>
//
// Source: https://physionet.org/content/eegmmidb/1.0.0/ (ODC-By 1.0). Download S001R01, R02, R03, R07, R11 first.
// Output: public/data/eeg/<id>.bin (Int16, channel-major, 0.1 µV per unit) + public/data/eeg/index.json

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { butterworth4, filtfilt } from '../lib/dsp.ts'

const CHANNELS = ['Fp1', 'Fz', 'C3', 'Cz', 'C4', 'Pz', 'O1', 'O2']
const SCALE_UV = 0.1 // one Int16 step = 0.1 µV
const HP_HZ = 0.5
const LP_HZ = 40

const RECORDINGS = [
  { id: 'S001R01', run: 1, title: 'Eyes open, resting', task: 'baseline-open' },
  { id: 'S001R02', run: 2, title: 'Eyes closed, resting', task: 'baseline-closed' },
  { id: 'S001R03', run: 3, title: 'Open & close left or right fist', task: 'motor' },
  { id: 'S001R07', run: 7, title: 'Open & close left or right fist', task: 'motor' },
  { id: 'S001R11', run: 11, title: 'Open & close left or right fist', task: 'motor' },
]

type Annotation = { onset: number; duration: number; label: string }

function readEdf(path: string) {
  const buf = readFileSync(path)
  const str = (o: number, n: number) => buf.toString('latin1', o, o + n).trim()
  const headerBytes = Number(str(184, 8))
  const nRecords = Number(str(236, 8))
  const recordSeconds = Number(str(244, 8))
  const ns = Number(str(252, 4))
  let o = 256
  const field = (width: number) => {
    const out: string[] = []
    for (let i = 0; i < ns; i++) out.push(str(o + i * width, width))
    o += ns * width
    return out
  }
  const labels = field(16)
  field(80) // transducer
  const units = field(8)
  const physMin = field(8).map(Number)
  const physMax = field(8).map(Number)
  const digMin = field(8).map(Number)
  const digMax = field(8).map(Number)
  field(80) // prefiltering
  const samplesPerRecord = field(8).map(Number)

  const recordBytes = samplesPerRecord.reduce((a, b) => a + b, 0) * 2
  const expected = headerBytes + nRecords * recordBytes
  if (buf.length !== expected) throw new Error(`${path}: ${buf.length} bytes, expected ${expected} (incomplete download?)`)

  const offsets: number[] = []
  samplesPerRecord.reduce((acc, n, i) => ((offsets[i] = acc), acc + n * 2), 0)

  const signal = (index: number) => {
    const n = samplesPerRecord[index]
    const out = new Float64Array(n * nRecords)
    const gain = (physMax[index] - physMin[index]) / (digMax[index] - digMin[index])
    for (let r = 0; r < nRecords; r++) {
      const base = headerBytes + r * recordBytes + offsets[index]
      for (let s = 0; s < n; s++) out[r * n + s] = (buf.readInt16LE(base + s * 2) - digMin[index]) * gain + physMin[index]
    }
    return out
  }

  // EDF+ time-stamped annotation lists: "+onset\x15duration\x14label\x14\x00"
  const annotations: Annotation[] = []
  const annIndex = labels.indexOf('EDF Annotations')
  if (annIndex >= 0) {
    for (let r = 0; r < nRecords; r++) {
      const base = headerBytes + r * recordBytes + offsets[annIndex]
      const text = buf.toString('latin1', base, base + samplesPerRecord[annIndex] * 2)
      for (const tal of text.split('\x00')) {
        const parts = tal.split('\x14')
        const [onsetPart, durationPart] = parts[0].split('\x15')
        for (const label of parts.slice(1).filter(Boolean)) annotations.push({ onset: Number(onsetPart), duration: Number(durationPart ?? 0), label })
      }
    }
  }

  const fs = samplesPerRecord[0] / recordSeconds
  return { labels: labels.map((l) => l.replace(/\.+$/, '')), units, fs, nRecords, recordSeconds, signal, annotations }
}

const inputDir = process.argv[2]
if (!inputDir) throw new Error('usage: node scripts/prepare-eeg.ts <dir-with-edf-files>')
const outDir = join(process.cwd(), 'public', 'data', 'eeg')
mkdirSync(outDir, { recursive: true })

const index = {
  source: 'PhysioNet EEG Motor Movement/Imagery Dataset v1.0.0 (eegmmidb), subject S001',
  sourceUrl: 'https://physionet.org/content/eegmmidb/1.0.0/',
  license: 'Open Data Commons Attribution License v1.0',
  citations: [
    'Schalk, G., McFarland, D.J., Hinterberger, T., Birbaumer, N., Wolpaw, J.R. BCI2000: A General-Purpose Brain-Computer Interface (BCI) System. IEEE Transactions on Biomedical Engineering 51(6):1034-1043, 2004.',
    'Goldberger, A., et al. PhysioBank, PhysioToolkit, and PhysioNet: Components of a new research resource for complex physiologic signals. Circulation 101(23):e215-e220, 2000.',
  ],
  processing: `Zero-phase 4th-order Butterworth band-pass ${HP_HZ}–${LP_HZ} Hz (forward-backward), stored as Int16 at ${SCALE_UV} µV per unit.`,
  channels: CHANNELS,
  scaleMicrovolts: SCALE_UV,
  recordings: [] as unknown[],
}

for (const rec of RECORDINGS) {
  const edf = readEdf(join(inputDir, `${rec.id}.edf`))
  const fs = edf.fs
  const sections = [...butterworth4('highpass', HP_HZ, fs), ...butterworth4('lowpass', LP_HZ, fs)]
  const length = edf.nRecords * edf.recordSeconds * fs
  const out = new Int16Array(CHANNELS.length * length)
  let clipped = 0
  CHANNELS.forEach((name, c) => {
    const index = edf.labels.findIndex((l) => l.toLowerCase() === name.toLowerCase())
    if (index < 0) throw new Error(`${rec.id}: channel ${name} not found`)
    if (edf.units[index] !== 'uV') throw new Error(`${rec.id}: ${name} unit ${edf.units[index]}`)
    const filtered = filtfilt(edf.signal(index), sections, fs * 4)
    for (let i = 0; i < length; i++) {
      const v = Math.round(filtered[i] / SCALE_UV)
      if (v > 32767 || v < -32768) clipped++
      out[c * length + i] = Math.max(-32768, Math.min(32767, v))
    }
  })
  writeFileSync(join(outDir, `${rec.id}.bin`), Buffer.from(out.buffer))
  index.recordings.push({ ...rec, fs, samples: length, seconds: length / fs, file: `/data/eeg/${rec.id}.bin`, annotations: edf.annotations, clippedSamples: clipped })
  console.log(`${rec.id}: ${length} samples @ ${fs} Hz × ${CHANNELS.length} ch, ${edf.annotations.length} annotations, ${clipped} clipped`)
}

writeFileSync(join(outDir, 'index.json'), JSON.stringify(index, null, 2))
console.log('wrote', join(outDir, 'index.json'))
