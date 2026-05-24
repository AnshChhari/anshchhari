'use client'

import { motion } from 'framer-motion'

export function Hero() {
  const mainText = 'Medical student.'
  const subText = 'Exploring AI, space systems, robotics, and thoughtful technology.'

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.1,
      },
    },
  }

  const charVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  }

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-32 overflow-hidden">
      {/* Ambient glow background effect */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-blue-500/10 via-transparent to-transparent blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-gradient-radial from-purple-500/5 via-transparent to-transparent blur-3xl" />
      </div>

      {/* Main heading with character reveal */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="mb-8"
      >
        <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-sans font-bold tracking-tight text-white text-center leading-none">
          {mainText.split('').map((char, idx) => (
            <motion.span
              key={idx}
              variants={charVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: idx * 0.02 }}
              className="inline-block"
            >
              {char}
            </motion.span>
          ))}
        </h1>
      </motion.div>

      {/* Sub-heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="mb-12 max-w-2xl"
      >
        <p className="text-lg sm:text-xl md:text-2xl text-white/70 font-light tracking-wide text-center leading-relaxed">
          {subText}
        </p>
      </motion.div>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <motion.a
          href="#cinema"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-4 bg-white/10 border border-white/20 rounded-lg text-white font-medium hover:bg-white/20 hover:border-white/40 transition-all duration-300 backdrop-blur-sm"
        >
          View Projects
        </motion.a>
        <motion.a
          href="#interests"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-4 bg-gradient-to-r from-blue-500/80 to-purple-500/80 rounded-lg text-white font-medium hover:from-blue-500 hover:to-purple-500 transition-all duration-300 backdrop-blur-sm"
        >
          Explore Interests
        </motion.a>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center gap-3"
        >
          <span className="text-xs font-mono text-white/50 tracking-widest uppercase">
            Scroll to explore
          </span>
          <svg
            className="w-6 h-6 text-white/30"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  )
}
