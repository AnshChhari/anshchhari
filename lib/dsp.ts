// Small, dependency-free DSP toolkit used both by the offline EEG preparation script
// (scripts/prepare-eeg.ts) and by the browser dashboard, so both compute identical numbers.

export type Biquad = { b0: number; b1: number; b2: number; a1: number; a2: number }

// Q values of the two second-order sections of a 4th-order Butterworth filter: 1 / (2 cos(θ)), θ = π/8, 3π/8.
const BUTTER4_Q = [1 / (2 * Math.cos(Math.PI / 8)), 1 / (2 * Math.cos((3 * Math.PI) / 8))]

// RBJ Audio-EQ-Cookbook biquads (bilinear transform with frequency pre-warping), normalised so a0 = 1.
function rbj(type: 'lowpass' | 'highpass' | 'notch', fc: number, fs: number, q: number): Biquad {
  const w0 = (2 * Math.PI * fc) / fs
  const cos = Math.cos(w0)
  const alpha = Math.sin(w0) / (2 * q)
  const a0 = 1 + alpha
  let b0: number, b1: number, b2: number
  if (type === 'lowpass') {
    b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2
  } else if (type === 'highpass') {
    b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2
  } else {
    b0 = 1; b1 = -2 * cos; b2 = 1
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 }
}

export function butterworth4(type: 'lowpass' | 'highpass', fc: number, fs: number): Biquad[] {
  return BUTTER4_Q.map((q) => rbj(type, fc, fs, q))
}

export function notch(fc: number, fs: number, q = 30): Biquad[] {
  return [rbj('notch', fc, fs, q)]
}

/** Direct-form II transposed biquad cascade (causal, single pass). */
export function applyCascade(x: Float64Array, sections: Biquad[]): Float64Array {
  let y = Float64Array.from(x)
  for (const s of sections) {
    const out = new Float64Array(y.length)
    let z1 = 0
    let z2 = 0
    for (let i = 0; i < y.length; i++) {
      const v = y[i]
      const o = s.b0 * v + z1
      z1 = s.b1 * v - s.a1 * o + z2
      z2 = s.b2 * v - s.a2 * o
      out[i] = o
    }
    y = out
  }
  return y
}

/** Zero-phase filtering (forward + backward pass) with odd reflection padding to suppress edge transients. */
export function filtfilt(x: Float64Array, sections: Biquad[], padLen: number): Float64Array {
  const n = x.length
  const pad = Math.min(padLen, n - 1)
  const ext = new Float64Array(n + 2 * pad)
  for (let i = 0; i < pad; i++) {
    ext[i] = 2 * x[0] - x[pad - i]
    ext[n + pad + i] = 2 * x[n - 1] - x[n - 2 - i]
  }
  ext.set(x, pad)
  const fwd = applyCascade(ext, sections)
  fwd.reverse()
  const bwd = applyCascade(fwd, sections)
  bwd.reverse()
  return bwd.slice(pad, pad + n)
}

/** In-place iterative radix-2 FFT. re/im length must be a power of two. */
export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) {
      ;[re[i], re[j]] = [re[j], re[i]]
      ;[im[i], im[j]] = [im[j], im[i]]
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len
    const wr = Math.cos(ang)
    const wi = Math.sin(ang)
    for (let i = 0; i < n; i += len) {
      let cr = 1
      let ci = 0
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci
        const ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr
        re[i + k + len / 2] = re[i + k] - ar
        im[i + k + len / 2] = im[i + k] - ai
        re[i + k] += ar
        im[i + k] += ai
        const t = cr * wr - ci * wi
        ci = cr * wi + ci * wr
        cr = t
      }
    }
  }
}

/**
 * Welch power spectral density (one-sided, density scaling, units²/Hz), Hann window, 50 % overlap.
 * Mean of each segment is removed. Returns frequencies and PSD for bins 0..nfft/2.
 */
export function welch(x: ArrayLike<number>, fs: number, nfft = 256): { freqs: Float64Array; psd: Float64Array } {
  const step = nfft / 2
  const win = new Float64Array(nfft)
  let winPow = 0
  for (let i = 0; i < nfft; i++) {
    win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / nfft) // periodic Hann
    winPow += win[i] * win[i]
  }
  const bins = nfft / 2 + 1
  const psd = new Float64Array(bins)
  let segments = 0
  const re = new Float64Array(nfft)
  const im = new Float64Array(nfft)
  for (let start = 0; start + nfft <= x.length; start += step) {
    let mean = 0
    for (let i = 0; i < nfft; i++) mean += x[start + i]
    mean /= nfft
    for (let i = 0; i < nfft; i++) {
      re[i] = (x[start + i] - mean) * win[i]
      im[i] = 0
    }
    fft(re, im)
    for (let k = 0; k < bins; k++) psd[k] += re[k] * re[k] + im[k] * im[k]
    segments++
  }
  const freqs = new Float64Array(bins)
  for (let k = 0; k < bins; k++) {
    freqs[k] = (k * fs) / nfft
    // density scaling; double every bin except DC and Nyquist for the one-sided spectrum
    const scale = (k === 0 || k === bins - 1 ? 1 : 2) / (fs * winPow * Math.max(segments, 1))
    psd[k] *= scale
  }
  return { freqs, psd }
}

/** Integrated power in [lo, hi) Hz using the rectangle rule over PSD bins. */
export function bandPower(freqs: Float64Array, psd: Float64Array, lo: number, hi: number): number {
  const df = freqs[1] - freqs[0]
  let p = 0
  for (let k = 0; k < freqs.length; k++) if (freqs[k] >= lo && freqs[k] < hi) p += psd[k] * df
  return p
}

export const EEG_BANDS = [
  { key: 'delta', label: 'Delta', lo: 1, hi: 4 },
  { key: 'theta', label: 'Theta', lo: 4, hi: 8 },
  { key: 'alpha', label: 'Alpha', lo: 8, hi: 13 },
  { key: 'beta', label: 'Beta', lo: 13, hi: 30 },
  { key: 'gamma', label: 'Gamma', lo: 30, hi: 40 },
] as const
