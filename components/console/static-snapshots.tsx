import Image from 'next/image'

/**
 * Stills captured from the live /network and /brain labs. Rendering the real
 * globe engine (Three.js + SGP4 worker + full catalogue) and the EEG decoder on
 * the home page costs megabytes of JS and binary data for a 380px card, so the
 * home deck shows a real frame instead and links out to the interactive lab.
 */

export function GlobeSnapshot() {
  return (
    <div className="relative h-[380px] w-full overflow-hidden bg-[#040a07]">
      <Image
        src="/media/globe-snapshot.webp"
        alt="Starlink constellation over Earth: satellite points, laser links and the lowest-latency route from New Delhi to New York."
        fill
        unoptimized
        sizes="(min-width: 1024px) 640px, 100vw"
        className="object-contain"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 sm:p-4">
        <span className="flex items-center gap-2 border border-[var(--nb-line)] bg-[var(--nb-paper)]/80 px-2.5 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] backdrop-blur-sm">
          <span aria-hidden="true" className="led led-amber" />
          SGP4 snapshot
        </span>
        <span className="border border-[var(--nb-line)] bg-[var(--nb-paper)]/80 px-2.5 py-1.5 text-right font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)] tabular-nums backdrop-blur-sm">
          11,182 sats
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-3 sm:p-4">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)]">
          New Delhi <span aria-hidden="true" className="text-[var(--nb-amber)]">→</span> New York
        </span>
        <span className="hidden font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--nb-muted)] sm:block">
          Live in the lab
        </span>
      </div>
    </div>
  )
}

export function EegSnapshot() {
  return (
    <div className="relative h-[380px] w-full overflow-hidden bg-[#08100c]">
      <Image
        src="/media/eeg-snapshot.webp"
        alt="Eight-channel EEG traces (Fp1 to O2) from the PhysioNet eyes-closed resting recording, with strong alpha waves over the occipital channels."
        fill
        unoptimized
        sizes="(min-width: 1024px) 640px, 100vw"
        className="object-cover"
      />
    </div>
  )
}
