'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import PdfModal from '@/components/pdf-modal'
import { Download, Eye } from 'lucide-react'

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

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
}

interface Paper {
  id: string
  badge: string
  badgeColor: 'green' | 'blue' | 'purple'
  title: string
  abstract: string
  tags: string[]
  pdfUrl: string
}

const papers: Paper[] = [
  {
    id: 'quantization-llama',
    badge: 'PUBLISHED PAPER',
    badgeColor: 'green',
    title: 'Empirical Evaluation of 4-Bit Post-Training Quantization on Llama-3-8B: Memory Footprint, Latency, and Multi-Domain Accuracy on Consumer Hardware',
    abstract:
      'A comprehensive empirical benchmarking of PTQ techniques (AWQ vs GPTQ) on Meta-Llama-3-8B-Instruct using an RTX 4090. Demonstrates a VRAM drop from 16.1 GB to 5.7 GB (saving 10.4 GB VRAM) and a 124% increase in decode throughput (121.5 tok/s) with only 1.8% degradation in HumanEval zero-shot accuracy.',
    tags: ['AWQ', 'GPTQ', 'Post-Training Quantization', 'vLLM', 'RTX 4090', 'HumanEval'],
    pdfUrl: '/papers/Ansh_Chhari_Quantization_Empirical_Revised.pdf',
  },
  {
    id: 'ffsc-dynamics',
    badge: 'RESEARCH NOTE',
    badgeColor: 'blue',
    title: 'Transient Gas-Gas Dynamics in Full-Flow Staged Combustion (FFSC) Methane/LOX Architectures',
    abstract:
      'Computational analysis of dual-preburner start sequences in FFSC engines. Investigates oxygen/fuel turbopump spin-up dynamics, autogenous pressurization, and gas-gas injection mixing stability.',
    tags: ['FFSC', 'LOX-CH4', 'Raptor Architecture', 'Turbopump Dynamics', 'Autogenous Pressurization'],
    pdfUrl: '/papers/ffsc-transient-dynamics.txt',
  },
  {
    id: 'leo-routing',
    badge: 'RESEARCH NOTE',
    badgeColor: 'purple',
    title: 'Direct-to-Cell Ephemeris Routing & Phased Array Spatial Beamforming in LEO Constellations',
    abstract:
      'Analyzing packet routing across Optical Inter-Satellite Links (OISL) for LEO satellite mesh networks with dynamic Doppler compensation for direct cellular handsets.',
    tags: ['Starlink Direct to Cell', 'Optical ISL', 'Phased Array', 'eNodeB Payload', 'LEO Routing'],
    pdfUrl: '/papers/leo-optical-routing.txt',
  },
]

const badgeStyles = {
  green: 'bg-green-500/10 text-green-400 border-green-500/30 hover:border-green-400',
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/30 hover:border-blue-400',
  purple: 'bg-purple-500/10 text-purple-400 border-purple-500/30 hover:border-purple-400',
}

export default function ResearchPage() {
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openPdf = (paper: Paper) => {
    setSelectedPaper(paper)
    setIsModalOpen(true)
  }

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
              RESEARCH & PUBLICATIONS
            </h1>
            <p className="text-lg text-zinc-400 max-w-2xl">
              Empirical benchmarks in Post-Training Quantization, Full-Flow Staged Combustion, and Orbital Communications.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Papers Grid */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {papers.map((paper) => (
              <motion.div
                key={paper.id}
                variants={itemVariants}
                className="bg-zinc-950/70 border border-zinc-800 hover:border-zinc-600 rounded-xl p-8 transition-all duration-300 group"
              >
                {/* Badge */}
                <div className="mb-4 flex items-start gap-3">
                  <Badge
                    variant="outline"
                    className={`text-xs font-mono uppercase tracking-wider ${badgeStyles[paper.badgeColor]}`}
                  >
                    {paper.badge}
                  </Badge>
                </div>

                {/* Title */}
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors">
                  {paper.title}
                </h2>

                {/* Abstract */}
                <p className="text-base text-zinc-300 mb-6 leading-relaxed">{paper.abstract}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {paper.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-mono text-zinc-400 bg-zinc-900/50 border border-zinc-800 px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => openPdf(paper)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-black font-mono text-xs font-bold uppercase tracking-wider rounded hover:bg-zinc-200 transition-all"
                  >
                    <Eye className="w-4 h-4" />
                    READ FULL PDF
                  </button>
                  <a
                    href={paper.pdfUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-2.5 border border-zinc-700 text-white font-mono text-xs font-bold uppercase tracking-wider rounded hover:border-cyan-400 hover:text-cyan-400 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    DOWNLOAD PDF
                  </a>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* PDF Modal */}
      {selectedPaper && (
        <PdfModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedPaper(null)
          }}
          pdfUrl={selectedPaper.pdfUrl}
          title={selectedPaper.title}
        />
      )}
    </div>
  )
}
