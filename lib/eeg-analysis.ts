// Analyses run on the prepared PhysioNet recordings (see scripts/prepare-eeg.ts).
// Shared by the /brain page and the offline verification test so both report the same numbers.

import { EEG_BANDS, bandPower, welch } from './dsp.ts'

export type EegAnnotation = { onset: number; duration: number; label: string }
export type EegRecordingMeta = {
  id: string
  run: number
  title: string
  task: 'baseline-open' | 'baseline-closed' | 'motor'
  fs: number
  samples: number
  seconds: number
  file: string
  annotations: EegAnnotation[]
}
export type EegIndex = {
  source: string
  sourceUrl: string
  license: string
  citations: string[]
  processing: string
  channels: string[]
  scaleMicrovolts: number
  recordings: EegRecordingMeta[]
}

/** Decoded recording: one Float64Array (µV) per channel. */
export type EegRecording = { meta: EegRecordingMeta; channels: Float64Array[] }

export function decodeRecording(meta: EegRecordingMeta, buffer: ArrayBuffer, channelCount: number, scale: number): EegRecording {
  const raw = new Int16Array(buffer)
  if (raw.length !== channelCount * meta.samples) throw new Error(`${meta.id}: expected ${channelCount * meta.samples} samples, got ${raw.length}`)
  const channels = Array.from({ length: channelCount }, (_, c) => {
    const out = new Float64Array(meta.samples)
    for (let i = 0; i < meta.samples; i++) out[i] = raw[c * meta.samples + i] * scale
    return out
  })
  return { meta, channels }
}

export const WELCH_NFFT = 256 // 1.6 s at 160 Hz → 0.625 Hz resolution

export function bandPowers(x: ArrayLike<number>, fs: number) {
  const { freqs, psd } = welch(x, fs, WELCH_NFFT)
  const absolute = EEG_BANDS.map((b) => bandPower(freqs, psd, b.lo, b.hi))
  const total = absolute.reduce((a, b) => a + b, 0)
  return { freqs, psd, absolute, relative: absolute.map((v) => (total > 0 ? v / total : 0)) }
}

/** Alpha (8–13 Hz) power over the whole recording for one channel, µV². */
export function alphaPower(rec: EegRecording, channelIndex: number) {
  const { freqs, psd } = welch(rec.channels[channelIndex], rec.meta.fs, WELCH_NFFT)
  return bandPower(freqs, psd, 8, 13)
}

/* ───────── Mini BCI decoder: mu-rhythm lateralisation, no training ───────── */

export const MU_BAND = { lo: 8, hi: 13 }
export const TRIAL_WINDOW = { start: 0.5, end: 4.0 } // seconds after cue onset

export type TrialResult = {
  run: number
  onset: number
  truth: 'left' | 'right'
  erdC3: number // log(mu power during movement / mu power during preceding rest), C3
  erdC4: number
  lateralisation: number // erdC4 − erdC3 (negative → right hemisphere desynchronised more → left hand)
  predicted: 'left' | 'right'
  correct: boolean
}

function segmentPower(x: Float64Array, fs: number, startSec: number, endSec: number) {
  const seg = x.subarray(Math.round(startSec * fs), Math.round(endSec * fs))
  const { freqs, psd } = welch(seg, fs, WELCH_NFFT)
  return bandPower(freqs, psd, MU_BAND.lo, MU_BAND.hi)
}

/**
 * For each movement cue (T1 = left fist, T2 = right fist in runs 3/7/11), compare mu power at C3 and C4
 * against the rest period (T0) immediately before it. Motor cortex desynchronises (ERD) contralaterally,
 * so a left-hand movement should lower mu power more over C4 than C3. The rule has no fitted parameters.
 */
export function decodeTrials(recordings: EegRecording[], channelNames: string[]): TrialResult[] {
  const c3 = channelNames.indexOf('C3')
  const c4 = channelNames.indexOf('C4')
  const results: TrialResult[] = []
  for (const rec of recordings) {
    if (rec.meta.task !== 'motor') continue
    const fs = rec.meta.fs
    const anns = rec.meta.annotations
    anns.forEach((a, k) => {
      if (a.label !== 'T1' && a.label !== 'T2') return
      const rest = anns[k - 1]
      if (!rest || rest.label !== 'T0') return
      const end = a.onset + TRIAL_WINDOW.end
      if (end * fs > rec.meta.samples) return
      const restStart = rest.onset + TRIAL_WINDOW.start
      const restEnd = Math.min(rest.onset + rest.duration, rest.onset + TRIAL_WINDOW.end)
      const erd = (ch: number) =>
        Math.log(segmentPower(rec.channels[ch], fs, a.onset + TRIAL_WINDOW.start, end) / segmentPower(rec.channels[ch], fs, restStart, restEnd))
      const erdC3 = erd(c3)
      const erdC4 = erd(c4)
      const lateralisation = erdC4 - erdC3
      const truth = a.label === 'T1' ? 'left' : 'right'
      const predicted = lateralisation < 0 ? 'left' : 'right'
      results.push({ run: rec.meta.run, onset: a.onset, truth, erdC3, erdC4, lateralisation, predicted, correct: predicted === truth })
    })
  }
  return results
}

/** One-sided exact binomial p-value: P(X ≥ k) for X ~ Bin(n, 0.5). */
export function binomialPValue(k: number, n: number): number {
  let logC = 0 // log C(n, 0)
  let p = 0
  for (let i = 0; i <= n; i++) {
    if (i > 0) logC += Math.log(n - i + 1) - Math.log(i)
    if (i >= k) p += Math.exp(logC - n * Math.LN2)
  }
  return Math.min(1, p)
}
