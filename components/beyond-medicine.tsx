'use client'

import { motion } from 'framer-motion'
import { Rocket, Cpu, Zap, Film } from 'lucide-react'

interface Card {
  title: string
  description: string
  icon: React.ReactNode
  color: string
}

export function BeyondMedicine() {
  const cards: Card[] = [
    {
      title: 'Space Systems',
      description: 'Learning rocket propulsion, reusable launch systems and modern aerospace engineering.',
      icon: <Rocket className="w-8 h-8" />,
      color: 'from-blue-500/20 to-blue-600/10',
    },
    {
      title: 'Falcon 9 & Starship',
      description: 'Deep fascination with SpaceX engineering, launch architecture and precision landing systems.',
      icon: <Zap className="w-8 h-8" />,
      color: 'from-orange-500/20 to-orange-600/10',
    },
    {
      title: 'Robotics',
      description: 'Following humanoid robotics, embodied AI and real-world machine intelligence.',
      icon: <Cpu className="w-8 h-8" />,
      color: 'from-purple-500/20 to-purple-600/10',
    },
    {
      title: 'Boston Dynamics & Figure AI',
      description: 'Studying locomotion systems and the future of human-like robots.',
      icon: <Cpu className="w-8 h-8" />,
      color: 'from-cyan-500/20 to-cyan-600/10',
    },
    {
      title: 'AI & Interfaces',
      description: 'Interested in intelligent systems, interfaces and future human-computer interaction.',
      icon: <Zap className="w-8 h-8" />,
      color: 'from-pink-500/20 to-pink-600/10',
    },
    {
      title: 'Cinematic Storytelling',
      description: 'Admiring films that combine emotion, ambition, tension and visual identity.',
      icon: <Film className="w-8 h-8" />,
      color: 'from-indigo-500/20 to-indigo-600/10',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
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
    <section id="interests" className="relative py-24 px-6 overflow-hidden">
      {/* Section background glow */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-radial from-purple-500/5 via-transparent to-transparent blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-20 text-center"
        >
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-sans font-bold text-white mb-4">
            Beyond Medicine
          </h2>
          <p className="text-lg text-white/60 font-light">
            Things I spend time learning, studying and obsessing over.
          </p>
        </motion.div>

        {/* Cards grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {cards.map((card, idx) => (
            <motion.div
              key={idx}
              variants={cardVariants}
              whileHover={{
                y: -8,
                transition: { duration: 0.3 },
              }}
              className="group relative"
            >
              {/* Card background glow on hover */}
              <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 rounded-xl blur-xl transition-opacity duration-500" />

              {/* Card content */}
              <div className={`relative glass-thick rounded-xl p-8 border border-white/10 group-hover:border-white/20 transition-all duration-300 h-full flex flex-col`}>
                {/* Icon with glow */}
                <div className="mb-6 inline-block">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${card.color} backdrop-blur-sm border border-white/10 group-hover:border-white/20 transition-all duration-300`}>
                    <div className="text-white/80 group-hover:text-white transition-colors">
                      {card.icon}
                    </div>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-white/90 transition-colors">
                  {card.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-white/60 leading-relaxed flex-grow group-hover:text-white/70 transition-colors">
                  {card.description}
                </p>

                {/* Hover indicator */}
                <div className="mt-6 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                  <span className="text-xs text-white/50 font-medium">Explore more</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
