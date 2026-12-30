import { GlitchText } from '@/components/glitch-text'

const bigItems = ['Neural map', 'Orbital mesh', 'EEG lab', 'Launch ledger', 'Lecture archive', 'Research papers']
const smallItems = ['Signal locked', 'Field notes vol. 01', 'Science / systems / questions', 'Open channel', 'Built on curiosity', 'Night watch active']

// Each row holds its own two-copy track so the -50% loop is seamless.
function Row({ reverse, duration, children }: { reverse?: boolean; duration: string; children: React.ReactNode }) {
  return (
    <div className="marquee-host" aria-hidden="true">
      <div className={`marquee ${reverse ? 'marquee-rev' : ''}`} style={{ ['--marquee-duration' as string]: duration }}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="marquee-dup flex shrink-0 items-center" aria-hidden="true">{children}</div>
      </div>
    </div>
  )
}

export function ConsoleTicker() {
  return (
    <section aria-label="Console signals" className="nb-card scan-sweep relative overflow-hidden">
      <p className="sr-only">
        Console sections: neural map, orbital mesh, EEG lab, launch ledger, lecture archive, and research papers. The archive is open, signal locked, and the night watch is active.
      </p>
      <Row duration="44s">
        {bigItems.map((item, index) => (
          <span key={item} className="flex shrink-0 items-center">
            <GlitchText
              text={item}
              hover
              className={`font-display text-[30px] uppercase leading-none sm:text-[38px] ${
                index % 3 === 0 ? 'text-outline' : index % 3 === 1 ? 'text-[var(--nb-ink)]' : 'text-[var(--nb-phosphor)]'
              }`}
            />
            <span aria-hidden="true" className="mx-5 inline-block size-2 rotate-45 bg-[var(--nb-amber)] sm:mx-7" />
          </span>
        ))}
      </Row>

      <div className="border-t border-[var(--nb-line)] py-2">
        <Row reverse duration="58s">
          {smallItems.map((item) => (
            <span key={item} className="flex shrink-0 items-center">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--nb-muted)]">{item}</span>
              <span aria-hidden="true" className="mx-5 h-px w-8 bg-[var(--nb-line)] sm:mx-7" />
            </span>
          ))}
        </Row>
      </div>
    </section>
  )
}
