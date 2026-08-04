'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PsychologyPlaylist from '@/components/psychology-playlist'
import PhilosophyGrid from '@/components/philosophy-grid'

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
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
}

export default function InterestsPage() {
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
              INTELLECTUAL INTERESTS
            </h1>
            <p className="text-lg text-zinc-400 max-w-2xl">
              Exploring Psychology, Philosophy, Technology Systems, and Hard Science Fiction narratives.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Tabbed Content */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Tabs defaultValue="psychology" className="w-full">
              {/* Tab List */}
              <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4 bg-zinc-950/50 border border-zinc-800 rounded-lg p-1 mb-12">
                <TabsTrigger
                  value="psychology"
                  className="text-xs font-mono uppercase tracking-wider data-[state=active]:bg-zinc-900 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400"
                >
                  Psychology
                </TabsTrigger>
                <TabsTrigger
                  value="philosophy"
                  className="text-xs font-mono uppercase tracking-wider data-[state=active]:bg-zinc-900 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400"
                >
                  Philosophy
                </TabsTrigger>
                <TabsTrigger
                  value="tech"
                  className="text-xs font-mono uppercase tracking-wider data-[state=active]:bg-zinc-900 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400"
                >
                  Tech & Systems
                </TabsTrigger>
                <TabsTrigger
                  value="fiction"
                  className="text-xs font-mono uppercase tracking-wider data-[state=active]:bg-zinc-900 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400"
                >
                  Sci-Fi
                </TabsTrigger>
              </TabsList>

              {/* Psychology Tab */}
              <TabsContent value="psychology" className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold font-mono text-white mb-2">Psychology & Cognitive Science</h2>
                    <p className="text-zinc-400">Curated lectures, cognitive science frameworks, and behavioral economics.</p>
                  </div>
                  <PsychologyPlaylist />
                </motion.div>
              </TabsContent>

              {/* Philosophy Tab */}
              <TabsContent value="philosophy" className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold font-mono text-white mb-2">Foundational Texts</h2>
                    <p className="text-zinc-400">Stoicism, existentialism, and epistemology.</p>
                  </div>
                  <PhilosophyGrid />
                </motion.div>
              </TabsContent>

              {/* Tech & Systems Tab */}
              <TabsContent value="tech" className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-2xl font-bold font-mono text-white mb-2">Technology & Systems</h2>
                    <p className="text-zinc-400 mb-8">AI Hardware, Quantization, Linux, and Aerospace Engineering.</p>
                  </div>

                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    {/* AI & ML Hardware */}
                    <motion.div
                      variants={itemVariants}
                      className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-6"
                    >
                      <h3 className="text-lg font-bold font-mono text-white mb-3">AI & ML Hardware</h3>
                      <ul className="space-y-2 text-sm text-zinc-400">
                        <li>Local quantized LLM deployments (GGUF, AWQ)</li>
                        <li>RTX 4090 / A100 GPU optimization</li>
                        <li>vLLM & inference frameworks</li>
                        <li>Model compression & knowledge distillation</li>
                      </ul>
                    </motion.div>

                    {/* Linux & Terminal */}
                    <motion.div
                      variants={itemVariants}
                      className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-6"
                    >
                      <h3 className="text-lg font-bold font-mono text-white mb-3">Linux & Development</h3>
                      <ul className="space-y-2 text-sm text-zinc-400">
                        <li>Ubuntu / Arch Linux system configuration</li>
                        <li>Terminal workflow & shell customization</li>
                        <li>CUDA toolkit & PyTorch setup</li>
                        <li>Git workflows & development tools</li>
                      </ul>
                    </motion.div>

                    {/* Aerospace Mechanics */}
                    <motion.div
                      variants={itemVariants}
                      className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-6"
                    >
                      <h3 className="text-lg font-bold font-mono text-white mb-3">Aerospace Engineering</h3>
                      <ul className="space-y-2 text-sm text-zinc-400">
                        <li>Rocket propulsion & combustion dynamics</li>
                        <li>Reusable launch system architecture</li>
                        <li>Full-flow staged combustion (FFSC)</li>
                        <li>Aerospace thermodynamics</li>
                      </ul>
                    </motion.div>

                    {/* Satellite Systems */}
                    <motion.div
                      variants={itemVariants}
                      className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-6"
                    >
                      <h3 className="text-lg font-bold font-mono text-white mb-3">Satellite Networks</h3>
                      <ul className="space-y-2 text-sm text-zinc-400">
                        <li>LEO constellation architecture</li>
                        <li>Optical inter-satellite links (OISL)</li>
                        <li>Direct-to-cell broadband systems</li>
                        <li>Ephemeris routing & Doppler compensation</li>
                      </ul>
                    </motion.div>
                  </motion.div>
                </motion.div>
              </TabsContent>

              {/* Sci-Fi Tab */}
              <TabsContent value="fiction" className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-2xl font-bold font-mono text-white mb-2">Hard Science Fiction</h2>
                    <p className="text-zinc-400 mb-8">Literature exploring scientifically grounded futures and deep ambition.</p>
                  </div>

                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {[
                      {
                        title: 'Dune',
                        author: 'Frank Herbert',
                        description: 'Epic political intrigue and ecological systems across galactic scale.',
                      },
                      {
                        title: 'The Three-Body Problem',
                        author: 'Liu Cixin',
                        description: 'Humanity\'s first contact with alien civilization—raw, complex, uncompromising.',
                      },
                      {
                        title: 'Project Hail Mary',
                        author: 'Andy Weir',
                        description: 'Solitary human ingenuity and scientific problem-solving against extinction.',
                      },
                      {
                        title: 'Neuromancer',
                        author: 'William Gibson',
                        description: 'Proto-cyberpunk exploration of AI consciousness and digital frontiers.',
                      },
                      {
                        title: 'Foundation',
                        author: 'Isaac Asimov',
                        description: 'Psychohistory and the collapse/restoration of galactic civilization.',
                      },
                      {
                        title: 'Rendezvous with Rama',
                        author: 'Arthur C. Clarke',
                        description: 'First contact with an interstellar probe—mysteries of alien engineering.',
                      },
                    ].map((book, idx) => (
                      <motion.div
                        key={idx}
                        variants={itemVariants}
                        className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-6 hover:border-cyan-400/30 transition-colors duration-300"
                      >
                        <h3 className="text-lg font-bold text-white mb-1">{book.title}</h3>
                        <p className="text-sm text-zinc-400 mb-3">{book.author}</p>
                        <p className="text-sm text-zinc-300 leading-relaxed">{book.description}</p>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
