'use client'

import { motion, type Variants } from 'framer-motion'

interface Card {
  title: string
  description: string
}

export function BeyondMedicine() {
  const cards: Card[] = [
    {
      title: 'Space Systems',
      description: 'Learning reusable launch systems and aerospace engineering.',
    },
    {
      title: 'Falcon 9 & Starship',
      description: 'Deep fascination with precision landings and launch architecture.',
    },
    {
      title: 'Rocket Propulsion',
      description: 'Exploring staged combustion and modern engine systems.',
    },
    {
      title: 'Robotics',
      description: 'Interested in humanoid systems and embodied intelligence.',
    },
    {
      title: 'Boston Dynamics & Figure',
      description: 'Following the evolution of real-world machine locomotion.',
    },
    {
      title: 'AI Systems',
      description: 'Interested in intelligent systems and future interfaces.',
    },
    {
      title: 'Cinematic Storytelling',
      description: 'Films that combine atmosphere, ambition and emotional depth.',
    },
  ]

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.15,
      },
    },
  }

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
      },
    },
  }

  return (
    <section id="explorations" className="relative py-24 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section heading - terminal style */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold text-white mb-3 tracking-tight">
            EXPLORATIONS
          </h2>
          <p className="text-base text-white/50 font-light tracking-wide">
            Systems, concepts and technologies I keep returning to.
          </p>
        </motion.div>

        {/* Cards grid - minimal, system-like */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {cards.map((card, idx) => (
            <motion.div
              key={idx}
              variants={cardVariants}
              className="group relative"
            >
              {/* Card with minimal border */}
              <div className="relative p-6 border border-white/10 group-hover:border-white/25 transition-all duration-300 bg-white/[0.01] hover:bg-white/[0.02] backdrop-blur-sm">
                {/* Subtle top accent line on hover */}
                <div className="absolute top-0 left-0 w-0 h-px bg-gradient-to-r from-cyan-500/50 to-transparent group-hover:w-8 transition-all duration-300" />

                {/* Title */}
                <h3 className="text-base font-mono font-semibold text-white mb-2 tracking-wide group-hover:text-white/90 transition-colors">
                  {card.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-white/50 leading-relaxed group-hover:text-white/60 transition-colors font-light">
                  {card.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
