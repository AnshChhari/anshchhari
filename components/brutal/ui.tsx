'use client'

import { Fragment, useId, useRef } from 'react'
import { motion, MotionConfig, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from 'framer-motion'

/* ───────── Page frame: dark page, cream comic card ───────── */

export function Frame({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <main className="nb-page">
        <ScrollProgress />
        <motion.div className="nb-frame" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
          <Twinkles />
          <div className="nb-frame-inner">{children}</div>
        </motion.div>
      </main>
    </MotionConfig>
  )
}

/** Chunky striped reading-progress bar pinned to the top of the viewport */
function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 })
  return <motion.div aria-hidden="true" className="nb-progress" style={{ scaleX }} />
}

/** Sparkles that twinkle in the cream background behind the content */
const TWINKLES = [
  { top: '7%', left: '46%', size: 18, color: 'var(--nb-yellow)', delay: 0 },
  { top: '22%', left: '3%', size: 14, color: 'var(--nb-pink)', delay: 1.1 },
  { top: '41%', left: '97%', size: 16, color: 'var(--nb-teal)', delay: 0.6 },
  { top: '58%', left: '1.5%', size: 12, color: 'var(--nb-orange)', delay: 1.8 },
  { top: '76%', left: '98%', size: 18, color: 'var(--nb-blue)', delay: 0.3 },
  { top: '92%', left: '50%', size: 13, color: 'var(--nb-yellow)', delay: 1.4 },
]

function Twinkles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {TWINKLES.map((t, i) => (
        <span key={i} className="nb-twinkle absolute" style={{ top: t.top, left: t.left, animationDelay: `${t.delay}s` }}>
          <Sparkle className="" fill={t.color} style={{ width: t.size, height: t.size }} />
        </span>
      ))}
    </div>
  )
}

/** Card tilts in 3D toward the cursor */
export function Tilt({ children, className = '', max = 8 }: { children: React.ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 220, damping: 18 })
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 220, damping: 18 })

  function onMove(event: React.PointerEvent) {
    if (reduce || event.pointerType !== 'mouse' || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }
  function onLeave() {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    // Measure the static outer wrapper, not the rotating card, so the tilt can't feed back on itself.
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`nb-lift-host [perspective:900px] ${className}`}>
      <motion.div style={reduce ? undefined : { rotateX, rotateY }} className="h-full">
        {children}
      </motion.div>
    </div>
  )
}

/** Element drifts toward the cursor while hovered */
export function Magnetic({ children, className = '', strength = 0.3 }: { children: React.ReactNode; className?: string; strength?: number }) {
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 260, damping: 15 })
  const y = useSpring(0, { stiffness: 260, damping: 15 })

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left - rect.width / 2) * strength)
    y.set((event.clientY - rect.top - rect.height / 2) * strength)
  }

  return (
    <motion.div className={className} style={{ x, y }} onPointerMove={onMove} onPointerLeave={() => { x.set(0); y.set(0) }}>
      {children}
    </motion.div>
  )
}

/** Letters spring in one by one; each letter hops and changes colour on hover */
const HOP_COLORS = ['var(--nb-pink)', 'var(--nb-teal)', 'var(--nb-orange)', 'var(--nb-blue)', 'var(--nb-yellow)']

export function BounceLetters({ text, delay = 0, className = '', wordClassName = '' }: { text: string; delay?: number; className?: string; wordClassName?: string }) {
  let index = 0
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
        {w > 0 && ' '}
        <span aria-hidden="true" className={`inline-block whitespace-nowrap ${wordClassName}`}>
          {word.split('').map((letter) => {
            const i = index++
            return (
              <motion.span
                key={i}
                className="nb-letter inline-block"
                initial={{ opacity: 0, y: '60%', rotate: i % 2 ? 14 : -14, scale: 0.6 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 420, damping: 16, delay: delay + i * 0.04 }}
                whileHover={{ y: '-14%', rotate: i % 2 ? 6 : -6, color: HOP_COLORS[i % HOP_COLORS.length], transition: { type: 'spring', stiffness: 500, damping: 10 } }}
              >
                {letter}
              </motion.span>
            )
          })}
        </span>
        </Fragment>
      ))}
    </span>
  )
}

/** Moves children with the page scroll at a different speed (parallax) */
export function Parallax({ children, className = '', distance = 80 }: { children: React.ReactNode; className?: string; distance?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, distance])
  return <motion.div ref={ref} className={className} style={{ y }}>{children}</motion.div>
}

/** Follows the cursor across a container (used for the rocket scene) */
export function PointerParallax({ children, className = '', strength = 18 }: { children: React.ReactNode; className?: string; strength?: number }) {
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 80, damping: 14 })
  const y = useSpring(0, { stiffness: 80, damping: 14 })
  const rotate = useTransform(x, [-strength, strength], [-3, 3])

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set(((event.clientX - rect.left) / rect.width - 0.5) * 2 * strength)
    y.set(((event.clientY - rect.top) / rect.height - 0.5) * 2 * strength)
  }

  return (
    <div className={className} onPointerMove={onMove} onPointerLeave={() => { x.set(0); y.set(0) }}>
      <motion.div className="size-full" style={{ x, y, rotate }}>{children}</motion.div>
    </div>
  )
}

/* ───────── Motion ───────── */

const springIn = { type: 'spring' as const, stiffness: 260, damping: 22 }

export function Pop({ children, className = '', delay = 0, as = 'div', id }: { children: React.ReactNode; className?: string; delay?: number; as?: 'div' | 'section' | 'footer' | 'article'; id?: string }) {
  const Component = { div: motion.div, section: motion.section, footer: motion.footer, article: motion.article }[as]
  return (
    <Component id={id} className={className} initial={{ opacity: 0, y: 28, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.1 }} transition={{ ...springIn, delay }}>
      {children}
    </Component>
  )
}

const parent: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } }
const child: Variants = { hidden: { opacity: 0, y: 24, rotate: -1.5 }, visible: { opacity: 1, y: 0, rotate: 0, transition: springIn } }

export function Stagger({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} variants={parent} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}>{children}</motion.div>
}

export function StaggerItem({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} variants={child}>{children}</motion.div>
}

/** Sticker that slaps on with a spring + tilt, and wobbles on hover. */
export function StickerPop({ children, className = '', rotate = -8, delay = 0.3 }: { children: React.ReactNode; className?: string; rotate?: number; delay?: number }) {
  return (
    <motion.div aria-hidden="true" className={`pointer-events-auto ${className}`} initial={{ opacity: 0, scale: 0.3, rotate: rotate - 30 }} whileInView={{ opacity: 1, scale: 1, rotate }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 320, damping: 14, delay }}>
      <div className="nb-wobble">{children}</div>
    </motion.div>
  )
}

/* ───────── Stickers & icons ───────── */

export function Smiley({ className = 'size-6', fill = 'var(--nb-yellow)' }: { className?: string; fill?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className}>
      <circle cx="20" cy="20" r="18" fill={fill} stroke="var(--nb-ink)" strokeWidth="2.5" />
      <g className="nb-eyes"><ellipse cx="14" cy="16" rx="2.2" ry="3.2" fill="var(--nb-ink)" />
      <ellipse cx="26" cy="16" rx="2.2" ry="3.2" fill="var(--nb-ink)" /></g>
      <path d="M11 23c3 6 15 6 18 0" fill="none" stroke="var(--nb-ink)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function SmileyFlower({ className = 'size-16', petal = 'var(--nb-pink)' }: { className?: string; petal?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx="50" cy="20" rx="11" ry="19" fill={petal} stroke="var(--nb-ink)" strokeWidth="2.5" transform={`rotate(${i * 36} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="20" fill="var(--nb-yellow)" stroke="var(--nb-ink)" strokeWidth="2.5" />
      <g className="nb-eyes"><ellipse cx="43" cy="46" rx="2.3" ry="3.4" fill="var(--nb-ink)" />
      <ellipse cx="57" cy="46" rx="2.3" ry="3.4" fill="var(--nb-ink)" /></g>
      <path d="M40 54c4 7 16 7 20 0" fill="none" stroke="var(--nb-ink)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function Sparkle({ className = 'size-5', fill = 'var(--nb-ink)', style }: { className?: string; fill?: string; style?: React.CSSProperties }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={className} style={style}><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill={fill} stroke="var(--nb-ink)" strokeWidth="1" /></svg>
}

export function Bolt({ className = 'size-5' }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={className}><path d="M13 1L3 14h7l-2 9 11-14h-7z" fill="var(--nb-yellow)" stroke="var(--nb-ink)" strokeWidth="2" strokeLinejoin="round" /></svg>
}

/** Spiky starburst badge ("LET'S GO!" / "COOL" in the reference) */
export function Starburst({ children, fill = 'var(--nb-blue)', className = 'size-28', spikes = 14, textClass = 'text-sm' }: { children: React.ReactNode; fill?: string; className?: string; spikes?: number; textClass?: string }) {
  const points = Array.from({ length: spikes * 2 }, (_, i) => {
    const r = i % 2 === 0 ? 48 : 38
    const a = (Math.PI * i) / spikes
    return `${50 + r * Math.sin(a)},${50 - r * Math.cos(a)}`
  }).join(' ')
  return (
    <div className={`relative grid place-items-center ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="nb-spin-slow absolute inset-0 size-full"><polygon points={points} fill={fill} stroke="var(--nb-ink)" strokeWidth="2.5" strokeLinejoin="round" /></svg>
      <span className={`nb-display relative text-center leading-none ${textClass}`}>{children}</span>
    </div>
  )
}

/** Round sticker with text running around a ring (the "HAVE A GOOD DAY" badge) */
export function RingSticker({ text, className = 'size-32', ring = 'var(--nb-teal)' }: { text: string; className?: string; ring?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <div className={`relative ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 120 120" className="nb-spin absolute inset-0 size-full">
        <defs><path id={`ring-${id}`} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
        <circle cx="60" cy="60" r="57" fill={ring} stroke="var(--nb-ink)" strokeWidth="3" />
        <text fontFamily="var(--font-archivo-black)" fontSize="13" letterSpacing="2" fill="var(--nb-ink)"><textPath href={`#ring-${id}`}>{text}</textPath></text>
      </svg>
      <div className="absolute inset-[24%]"><SmileyFlower className="size-full" /></div>
    </div>
  )
}

/** Speech bubble ("OMG!") */
export function Bubble({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative inline-block ${className}`}>
      <span className="nb-display relative z-10 block rounded-[999px] border-[2.5px] border-[var(--nb-ink)] bg-[var(--nb-blue)] px-4 py-2 text-lg text-white [-webkit-text-stroke:1px_var(--nb-ink)]">{children}</span>
      <svg aria-hidden="true" viewBox="0 0 20 14" className="absolute -bottom-[9px] left-6 z-20 h-3.5 w-5"><path d="M0 0 L8 14 L16 0" fill="var(--nb-blue)" stroke="var(--nb-ink)" strokeWidth="2.5" strokeLinejoin="round" /><path d="M1.5 0 H14.5" stroke="var(--nb-blue)" strokeWidth="4" /></svg>
    </div>
  )
}

export function GlobeIcon({ className = 'size-6' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" /><ellipse cx="12" cy="12" rx="4.5" ry="10" /><path d="M2 12h20M4 6.5h16M4 17.5h16" />
    </svg>
  )
}

/* ───────── Cartoon rocket illustration (fills the big pink panel, like the van in the reference) ───────── */

export function RocketScene({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 300" className={className}>
      {/* speed lines */}
      {[[40, 250, 130, 160], [70, 280, 170, 180], [10, 210, 90, 130], [110, 295, 190, 215]].map(([x1, y1, x2, y2], i) => (
        <line key={i} className="nb-dash" style={{ animationDelay: `${i * -0.2}s` }} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--nb-ink)" strokeWidth="3" strokeLinecap="round" strokeDasharray="18 10" />
      ))}
      {/* clouds of exhaust */}
      <g fill="var(--nb-paper)" stroke="var(--nb-ink)" strokeWidth="3">
        {[[70, 262, 30], [112, 250, 34], [150, 270, 26], [32, 282, 24], [186, 286, 20]].map(([cx, cy, r], i) => (
          <circle key={i} className="nb-puff" style={{ animationDelay: `${i * 0.35}s` }} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      {/* stars */}
      <g transform="translate(330 40)"><path className="nb-twinkle-svg" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill="var(--nb-yellow)" stroke="var(--nb-ink)" strokeWidth="2" /></g>
      <g transform="translate(60 50) scale(.7)"><path className="nb-twinkle-svg" style={{ animationDelay: '.8s' }} d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill="var(--nb-paper)" stroke="var(--nb-ink)" strokeWidth="2" /></g>
      <g transform="translate(370 190) scale(.8)"><path className="nb-twinkle-svg" style={{ animationDelay: '1.5s' }} d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill="var(--nb-paper)" stroke="var(--nb-ink)" strokeWidth="2" /></g>
      <circle cx="300" cy="250" r="5" fill="var(--nb-ink)" /><circle cx="250" cy="40" r="4" fill="var(--nb-ink)" />
      {/* planet */}
      <g transform="translate(330 120)"><g className="nb-sway">
        <circle r="34" fill="var(--nb-orange)" stroke="var(--nb-ink)" strokeWidth="3" />
        <path d="M-22 -10 q10 -6 18 2 M2 14 q10 -4 16 4" fill="none" stroke="var(--nb-ink)" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse rx="54" ry="11" fill="none" stroke="var(--nb-ink)" strokeWidth="3" transform="rotate(-18)" />
      </g></g>
      {/* rocket */}
      <g transform="translate(205 150) rotate(42)">
        <g className="nb-bob" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <g className="nb-flicker" style={{ transformBox: 'fill-box' }}>
            <path d="M-24 72 Q0 175 24 72 Z" fill="var(--nb-orange)" stroke="var(--nb-ink)" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M-12 72 Q0 130 12 72 Z" fill="var(--nb-yellow)" stroke="var(--nb-ink)" strokeWidth="2.5" />
          </g>
          <path d="M-40 18 L-74 74 L-38 64 Z" fill="var(--nb-teal)" stroke="var(--nb-ink)" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M40 18 L74 74 L38 64 Z" fill="var(--nb-teal)" stroke="var(--nb-ink)" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="-24" y="60" width="48" height="16" rx="3" fill="var(--nb-ink)" />
          <path d="M0 -112 C44 -72 48 -8 42 64 L-42 64 C-48 -8 -44 -72 0 -112 Z" fill="var(--nb-paper)" stroke="var(--nb-ink)" strokeWidth="3.5" />
          <path d="M0 -112 C22 -92 33 -70 37 -52 L-37 -52 C-33 -70 -22 -92 0 -112 Z" fill="var(--nb-red)" stroke="var(--nb-ink)" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cy="-10" r="20" fill="var(--nb-blue)" stroke="var(--nb-ink)" strokeWidth="4" />
          <path d="M-8 -18 q5 -6 12 -4" fill="none" stroke="var(--nb-paper)" strokeWidth="3" strokeLinecap="round" />
          <path d="M-14 30 h10 v-10 h8 v10 h10 v8 h-10 v10 h-8 v-10 h-10z" fill="var(--nb-red)" stroke="var(--nb-ink)" strokeWidth="2" />
          {/* halftone shading on the body */}
          <path d="M20 -60 C34 -30 38 10 36 58 L22 58 C24 10 22 -30 20 -60 Z" fill="rgba(17,17,17,.12)" />
        </g>
      </g>
    </svg>
  )
}
