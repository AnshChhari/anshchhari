'use client'

import { motion, type Variants } from 'framer-motion'
import Image from 'next/image'

interface Movie {
  title: string
  year: number
  poster: string
  meaning: string
}

export function CinemaSection() {
  const movies: Movie[] = [
    {
      title: 'Interstellar',
      year: 2014,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-I2VsBHu3gKMUvj5yvXfI7CyXpLyrUd.png',
      meaning: 'Scale, time and ambition.',
    },
    {
      title: 'The Godfather',
      year: 1972,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-5hjpgTBHLga5Dnb3OtGShaShEyqq7n.png',
      meaning: 'Masterpiece of power and control.',
    },
    {
      title: 'The Social Network',
      year: 2010,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-fVwTq3mh9OX00BgkXkk03XYFvcFvHd.png',
      meaning: 'Technology as culture.',
    },
    {
      title: 'Parasite',
      year: 2019,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-8pjP3Xk4JUDVIzZrLaka0FUfKNATSc.png',
      meaning: 'Social structures and decay.',
    },
    {
      title: 'Chungking Express',
      year: 1994,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-smTBVWnlcncmQRHIalh8doMPlvzHQG.png',
      meaning: 'Poetry in motion.',
    },
    {
      title: 'Whiplash',
      year: 2014,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-cFrpu9J0Mvd5DTBnK51IPjdm0yar7A.png',
      meaning: 'Obsession and precision.',
    },
    {
      title: 'The Martian',
      year: 2015,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-k7rSfZzJ0pxAnkJzesHHO0RAZCDaSl.png',
      meaning: 'Engineering the impossible.',
    },
    {
      title: 'Project Hail Mary',
      year: 2021,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-ZILEBiuKci1kenSC3oPBl4O4bvh42H.png',
      meaning: 'Humanity&apos;s last breath.',
    },
  ]

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  }

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 40 },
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
    <section id="archive" className="relative py-24 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section heading - terminal style */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold text-white mb-3 tracking-tight">
            CINEMATIC ARCHIVE
          </h2>
          <p className="text-base text-white/50 font-light tracking-wide">
            Films that stayed in memory.
          </p>
        </motion.div>

        {/* Movies grid - 4 columns */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {movies.map((movie, idx) => (
            <motion.div
              key={idx}
              variants={cardVariants}
              className="group relative"
            >
              {/* Movie card - minimal, archived aesthetic */}
              <motion.div
                whileHover={{
                  y: -6,
                  transition: { duration: 0.25 },
                }}
                className="relative h-80 overflow-hidden border border-white/10 group-hover:border-white/25 transition-all duration-300 bg-black/40"
              >
                {/* Poster image */}
                <div className="relative w-full h-full">
                  <Image
                    src={movie.poster}
                    alt={movie.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    priority={idx < 4}
                  />

                  {/* Dark overlay - very dark to preserve archival feel */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90 group-hover:opacity-75 transition-opacity duration-300" />

                  {/* Subtle scanlines overlay */}
                  <div className="absolute inset-0 opacity-[0.03] bg-gradient-to-b from-white to-transparent pointer-events-none" />
                </div>

                {/* Content overlay */}
                <div className="absolute inset-0 flex flex-col justify-end p-4">
                  {/* Year - monospace */}
                  <div className="mb-3">
                    <span className="text-xs font-mono text-white/40 tracking-wider">
                      [{movie.year}]
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-mono font-semibold text-white mb-2 group-hover:text-white/90 transition-colors tracking-wide">
                    {movie.title}
                  </h3>

                  {/* Metadata - revealed on hover */}
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    whileHover={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-xs text-white/50 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-light"
                  >
                    {movie.meaning}
                  </motion.p>
                </div>

                {/* Subtle top glow on hover */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
