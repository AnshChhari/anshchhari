'use client'

import { motion } from 'framer-motion'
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
      title: 'Project Hail Mary',
      year: 2026,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-ZILEBiuKci1kenSC3oPBl4O4bvh42H.png',
      meaning: 'Built my fascination for scale, time and ambition.',
    },
    {
      title: 'The Martian',
      year: 2015,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-k7rSfZzJ0pxAnkJzesHHO0RAZCDaSl.png',
      meaning: 'Ingenuity against impossible odds.',
    },
    {
      title: 'The Godfather',
      year: 1972,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-5hjpgTBHLga5Dnb3OtGShaShEyqq7n.png',
      meaning: 'Masterpiece of storytelling and power.',
    },
    {
      title: 'Whiplash',
      year: 2014,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-cFrpu9J0Mvd5DTBnK51IPjdm0yar7A.png',
      meaning: 'Intensity and obsession portrayed perfectly.',
    },
    {
      title: 'Parasite',
      year: 2019,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-8pjP3Xk4JUDVIzZrLaka0FUfKNATSc.png',
      meaning: 'Social commentary through brilliant visuals.',
    },
    {
      title: 'The Social Network',
      year: 2010,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-fVwTq3mh9OX00BgkXkk03XYFvcFvHd.png',
      meaning: 'Made technology feel cultural.',
    },
    {
      title: 'Chungking Express',
      year: 1994,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-smTBVWnlcncmQRHIalh8doMPlvzHQG.png',
      meaning: 'Poetic cinema that captures emotion.',
    },
    {
      title: 'Interstellar',
      year: 2014,
      poster: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-I2VsBHu3gKMUvj5yvXfI7CyXpLyrUd.png',
      meaning: 'Scale, time and humanity&apos;s reach.',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  }

  const cardVariants = {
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
    <section id="cinema" className="relative py-24 px-6 overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-gradient-radial from-blue-500/5 via-transparent to-transparent blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-radial from-purple-500/5 via-transparent to-transparent blur-3xl" />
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
            Cinema I Keep Revisiting
          </h2>
          <p className="text-lg text-white/60 font-light">
            Stories, visuals and characters that stayed with me.
          </p>
        </motion.div>

        {/* Movies grid */}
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
              {/* Movie poster card */}
              <motion.div
                whileHover={{
                  y: -12,
                  transition: { duration: 0.3 },
                }}
                className="relative h-96 rounded-xl overflow-hidden movie-card"
              >
                {/* Poster image */}
                <div className="relative w-full h-full">
                  <Image
                    src={movie.poster}
                    alt={movie.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-70 transition-opacity duration-300" />

                  {/* Content overlay */}
                  <div className="absolute inset-0 flex flex-col justify-end p-6">
                    {/* Year badge */}
                    <div className="mb-4">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-mono text-white/60 bg-white/5 border border-white/10 group-hover:bg-white/10 group-hover:text-white/80 transition-all duration-300">
                        {movie.year}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-white transition-colors">
                      {movie.title}
                    </h3>

                    {/* Meaning - revealed on hover */}
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      whileHover={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="text-sm text-white/70 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    >
                      {movie.meaning}
                    </motion.p>
                  </div>
                </div>

                {/* Glow border on hover */}
                <div className="absolute inset-0 rounded-xl border border-white/0 group-hover:border-white/20 transition-colors duration-300 pointer-events-none" />
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
