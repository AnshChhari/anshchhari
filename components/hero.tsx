'use client'

import { motion, type Variants } from 'framer-motion'
import { ArrowDown } from 'lucide-react'

export function Hero() {
  const mainText = 'Ansh Chhari'
  const subText = 'A 17yr old guy who likes to tinker stuff and is currently interested in Artificial Intelligence, Satellite Mesh Networks, BCIs, Philosophy and Psychology.'

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-32 pb-20 overflow-hidden">
      {/* Animated background glows */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {/* Primary green glow */}
        <motion.div
          animate={{
            y: [0, 50, 0],
            opacity: [0.2, 0.35, 0.2],
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-radial from-green-500/20 via-green-500/5 to-transparent blur-3xl pointer-events-none"
        />
        
        {/* Secondary emerald glow */}
        <motion.div
          animate={{
            y: [50, 0, 50],
            opacity: [0.15, 0.3, 0.15],
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-radial from-emerald-500/15 via-emerald-500/5 to-transparent blur-3xl pointer-events-none"
        />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="text-center max-w-4xl"
      >
        {/* Prefix text */}
        <motion.p
          variants={itemVariants}
          className="text-xs md:text-sm font-mono text-green-400 tracking-[0.2em] uppercase mb-6 opacity-80"
        >
          Hey, I am
        </motion.p>

        {/* Main title */}
        <motion.h1
          variants={itemVariants}
          className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-mono font-black tracking-tighter text-white mb-8 leading-none"
        >
          {mainText}
        </motion.h1>

        {/* Divider */}
        <motion.div
          variants={itemVariants}
          className="w-24 h-1 bg-gradient-to-r from-green-500/50 via-green-400 to-green-500/50 mx-auto mb-8 rounded-full"
        />

        {/* Sub-heading */}
        <motion.p
          variants={itemVariants}
          className="text-base md:text-lg lg:text-xl text-white/70 font-light tracking-wide mb-12 leading-relaxed max-w-2xl mx-auto"
        >
          {subText}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <motion.a
            href="#research"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-black font-mono text-sm font-bold uppercase tracking-wider rounded hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300"
          >
            View Research
          </motion.a>
          <motion.a
            href="https://www.instagram.com/anshchhari1/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 border border-white/30 text-white font-mono text-sm font-bold uppercase tracking-wider rounded hover:bg-white/5 hover:border-white/60 transition-all duration-300 backdrop-blur-sm"
          >
            Connect
          </motion.a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="flex flex-col items-center gap-3"
        >
          <span className="text-xs font-mono text-white/40 tracking-widest uppercase">
            Scroll to explore
          </span>
          <ArrowDown className="w-5 h-5 text-white/40" />
        </motion.div>
      </motion.div>
    </section>
  )
}
