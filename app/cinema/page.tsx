'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'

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

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
}

interface Movie {
  title: string
  year: number
  director: string
  genre: string
  rating: number
  quote: string
  poster: string
}

const movies: Movie[] = [
  {
    title: 'Interstellar',
    year: 2014,
    director: 'Christopher Nolan',
    genre: 'Sci-Fi / Epic',
    rating: 9.8,
    quote: 'Mankind was born on Earth, it was never meant to die here.',
    poster: 'https://images.unsplash.com/photo-1446080858730-f8a9cd85b402?auto=format&fit=crop&q=80&w=500&h=750',
  },
  {
    title: 'The Social Network',
    year: 2010,
    director: 'David Fincher',
    genre: 'Drama / Tech',
    rating: 9.5,
    quote: "You don't get to 500 million friends without making a few enemies.",
    poster: 'https://images.unsplash.com/photo-1535016120754-18c4601439b4?auto=format&fit=crop&q=80&w=500&h=750',
  },
  {
    title: 'The Martian',
    year: 2015,
    director: 'Ridley Scott',
    genre: 'Sci-Fi / Survival',
    rating: 9.2,
    quote: "I'm going to have to science the [heck] out of this.",
    poster: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=500&h=750',
  },
  {
    title: 'Whiplash',
    year: 2014,
    director: 'Damien Chazelle',
    genre: 'Drama / Thriller',
    rating: 9.1,
    quote: "There are no two words in the English language more harmful than good job.",
    poster: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=500&h=750',
  },
  {
    title: 'Parasite',
    year: 2019,
    director: 'Bong Joon-ho',
    genre: 'Thriller / Drama',
    rating: 9.0,
    quote: 'Respect!',
    poster: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&q=80&w=500&h=750',
  },
  {
    title: 'The Godfather',
    year: 1972,
    director: 'Francis Ford Coppola',
    genre: 'Crime / Drama',
    rating: 9.9,
    quote: 'I am going to make him an offer he cannot refuse.',
    poster: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&q=80&w=500&h=750',
  },
  {
    title: 'Chungking Express',
    year: 1994,
    director: 'Wong Kar-wai',
    genre: 'Romance / Drama',
    rating: 8.8,
    quote: 'Everyone has times when they think about themselves.',
    poster: 'https://images.unsplash.com/photo-1533613220915-609f21a20626?auto=format&fit=crop&q=80&w=500&h=750',
  },
  {
    title: 'Project Hail Mary',
    year: 2021,
    director: 'Phil Lord & Christopher Miller',
    genre: 'Sci-Fi / Adventure',
    rating: 8.9,
    quote: 'A lone astronaut on a mission to save humanity.',
    poster: 'https://images.unsplash.com/photo-1542156822-fe94f556b020?auto=format&fit=crop&q=80&w=500&h=750',
  },
]

export default function CinemaPage() {
  return (
    <div className="min-h-screen bg-black overflow-hidden">
      {/* Page Header */}
      <section className="px-6 py-20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-mono text-white mb-4">
              CINEMATIC ARCHIVE
            </h1>
            <p className="text-lg text-zinc-400 max-w-2xl">
              A curated collection of films that have shaped perspective on ambition, scale, and human innovation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Movie Gallery */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {movies.map((movie, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="group relative h-96 rounded-xl overflow-hidden"
              >
                {/* Poster Image */}
                <div className="relative w-full h-full">
                  <Image
                    src={movie.poster}
                    alt={movie.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />

                  {/* Dark Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-90 group-hover:opacity-75 transition-opacity duration-300" />

                  {/* Scanline Effect */}
                  <div className="absolute inset-0 opacity-[0.02] bg-gradient-to-b from-white to-transparent pointer-events-none" />

                  {/* Border */}
                  <div className="absolute inset-0 border border-white/10 group-hover:border-cyan-400/30 transition-colors duration-300 pointer-events-none" />
                </div>

                {/* Content Overlay */}
                <div className="absolute inset-0 flex flex-col justify-end p-4">
                  {/* Year Badge */}
                  <div className="mb-3">
                    <span className="text-xs font-mono text-zinc-300 bg-black/60 px-2.5 py-1 rounded border border-zinc-700/50">
                      {movie.year}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold font-mono text-white mb-2 group-hover:text-cyan-300 transition-colors tracking-wide">
                    {movie.title}
                  </h3>

                  {/* Director */}
                  <p className="text-xs text-zinc-400 font-mono mb-2">{movie.director}</p>

                  {/* Metadata - Revealed on Hover */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileHover={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">{movie.genre}</span>
                      <span className="text-cyan-400 font-bold">{movie.rating}/10</span>
                    </div>
                    <p className="text-xs italic text-zinc-300 border-t border-zinc-700/50 pt-2">
                      "{movie.quote}"
                    </p>
                  </motion.div>

                  {/* Top Accent Line on Hover */}
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  )
}
