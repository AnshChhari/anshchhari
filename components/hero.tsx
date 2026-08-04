'use client'

import { motion } from 'framer-motion'

export function Hero() {
  const mainText = 'Ansh Chhari'
  const subText = 'Architecting at the edge of Propulsion, Satellite Networks & Artificial Intelligence.'

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-32 pb-20 overflow-hidden">
      {/* Subtle atmospheric background */}
      <div className="absolute inset-0 -z-10">
        {/* Very subtle cyan glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-gradient-radial from-cyan-500/5 via-transparent to-transparent blur-3xl opacity-40" />
      </div>

      {/* Main title - large, monospace, industrial */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="mb-8"
      >
        <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-mono font-bold tracking-wide text-white text-center leading-none">
          {mainText}
        </h1>
      </motion.div>

      {/* Sub-heading */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mb-20 max-w-2xl"
      >
        <p className="text-base sm:text-lg md:text-xl text-white/60 font-light tracking-wide text-center leading-relaxed">
          {subText}
        </p>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-20 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="flex flex-col items-center gap-4"
        >
          <span className="text-xs font-mono text-white/40 tracking-widest uppercase">
            Scroll
          </span>
          <div className="w-px h-8 bg-gradient-to-b from-white/30 to-transparent" />
        </motion.div>
      </motion.div>
    </section>
  )
}
