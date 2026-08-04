'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Paper {
  id: string
  category: string
  date: string
  title: string
  abstract: string
  tags: string[]
  pdfUrl: string
  status?: 'published' | 'draft'
}

interface ResearchSectionProps {
  onPaperSelected?: (paper: Paper) => void
}

const papers: Paper[] = [
  {
    id: 'llama3-quantization',
    category: 'AI / ML & PTQ',
    date: 'July 5, 2026',
    title: 'Empirical Evaluation of 4-Bit Post-Training Quantization on Llama-3-8B: Memory Footprint, Latency, and Multi-Domain Accuracy on Consumer Hardware',
    abstract:
      'A comprehensive empirical benchmarking of Post-Training Quantization (PTQ) techniques—specifically Activation-Aware Weight Quantization (AWQ) and GPTQ—applied to Meta-Llama-3-8B-Instruct on NVIDIA RTX 4090. Results demonstrate that 4-bit AWQ reduces VRAM footprint from 16.1 GB to 5.7 GB (saving 10.4 GB), boosting decode throughput by 124% (to 121.5 tok/s) with only a 1.8% degradation in zero-shot coding accuracy (HumanEval).',
    tags: ['#AWQ', '#GPTQ', '#PostTrainingQuantization', '#vLLM', '#RTX4090', '#HumanEval', '#MMLU'],
    pdfUrl: '/papers/Ansh_Chhari_Quantization_Empirical_Revised.pdf',
    status: 'published',
  },
  {
    id: 'ffsc-engine-dynamics',
    category: 'AEROSPACE PROPULSION',
    date: 'In Progress',
    title: 'Transient Gas-Gas Dynamics in Full-Flow Staged Combustion (FFSC) Methane/LOX Architectures',
    abstract:
      'Investigating fluid-thermal dynamics during transient throttling in dual-preburner Full-Flow Staged Combustion (FFSC) rocket engines. Analyzes oxygen and fuel turbopump spin-up stability, autogenous tank pressurization, and gas-gas injector mixing efficiency under sub-critical to super-critical pressure transitions.',
    tags: ['#FullFlowStagedCombustion', '#DualPreburner', '#AutogenousPressurization', '#RaptorArchitecture', '#LOX-CH4'],
    pdfUrl: '/papers/ffsc-transient-dynamics.txt',
    status: 'draft',
  },
  {
    id: 'starlink-direct-to-cell',
    category: 'SATELLITE SYSTEMS',
    date: 'In Progress',
    title: 'Direct-to-Cell Ephemeris Routing & Phased Array Spatial Beamforming in LEO Constellations',
    abstract:
      'An inquiry into low-latency packet routing across Optical Inter-Satellite Links (OISL) within Low-Earth Orbit (LEO) satellite constellations. Benchmarks Doppler compensation algorithms and dynamic eNodeB payload spatial beamforming for direct broadband connectivity to unmodified mobile handsets.',
    tags: ['#StarlinkDtC', '#OpticalISL', '#PhasedArray', '#eNodeB', '#DopplerCompensation', '#LEOMesh'],
    pdfUrl: '/papers/leo-optical-routing.txt',
    status: 'draft',
  },
]

export function ResearchSection() {
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOpenPaper = (paper: Paper) => {
    setSelectedPaper(paper)
    setIsModalOpen(true)
  }

  const handleClosePaper = () => {
    setIsModalOpen(false)
    setTimeout(() => setSelectedPaper(null), 300)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.15,
      },
    },
  }

  const cardVariants = {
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
    <>
      <section id="research" className="relative py-24 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          {/* Section heading */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold text-white mb-3 tracking-tight">
              RESEARCH & PUBLICATIONS
            </h2>
            <p className="text-base text-white/50 font-light tracking-wide">
              Peer-reviewed papers and technical investigations.
            </p>
          </motion.div>

          {/* Papers grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-8"
          >
            {papers.map((paper, idx) => (
              <motion.div key={idx} variants={cardVariants} className="group relative">
                {/* Paper card */}
                <div className="p-6 border border-zinc-800/80 bg-zinc-950/40 hover:border-zinc-700 transition-all duration-300 rounded-sm">
                  {/* Header row */}
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      {/* Category tag */}
                      <div className="mb-3 flex items-center gap-2">
                        <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase">
                          [ {paper.category} ]
                        </span>
                        {paper.status === 'draft' && (
                          <span className="text-xs font-mono text-zinc-600 tracking-wider uppercase border border-zinc-700 px-2 py-0.5">
                            Draft
                          </span>
                        )}
                      </div>

                      {/* Date */}
                      <p className="text-xs font-mono text-zinc-400 tracking-wider uppercase mb-3">
                        {paper.date}
                      </p>

                      {/* Title */}
                      <h3 className="text-lg sm:text-xl font-mono font-semibold text-white mb-4 leading-snug tracking-wide group-hover:text-white/90 transition-colors">
                        {paper.title}
                      </h3>
                    </div>
                  </div>

                  {/* Abstract */}
                  <p className="text-sm text-zinc-400 leading-relaxed mb-6 group-hover:text-zinc-300 transition-colors">
                    {paper.abstract}
                  </p>

                  {/* Tags */}
                  <div className="mb-6 flex flex-wrap gap-2">
                    {paper.tags.map((tag, tagIdx) => (
                      <span key={tagIdx} className="text-xs text-zinc-500 font-mono">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 pt-6 border-t border-zinc-800/50">
                    <button
                      onClick={() => handleOpenPaper(paper)}
                      className="border border-zinc-700 hover:border-white text-xs font-mono py-1.5 px-3 uppercase tracking-widest text-zinc-300 hover:text-white transition-all duration-200"
                    >
                      {paper.status === 'published' ? 'Read Paper (PDF)' : 'Read Draft (PDF)'}
                    </button>
                    <button className="border border-zinc-700 hover:border-white text-xs font-mono py-1.5 px-3 uppercase tracking-widest text-zinc-300 hover:text-white transition-all duration-200">
                      Summary
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* PDF Modal */}
      <AnimatePresence>
        {isModalOpen && selectedPaper && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8 bg-black/80 backdrop-blur-sm"
            onClick={handleClosePaper}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-black border border-zinc-800/80 rounded-sm w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between bg-zinc-950/40">
                <div className="flex-1">
                  <h2 className="text-sm font-mono text-white tracking-wide truncate">{selectedPaper.title}</h2>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <a
                    href={selectedPaper.pdfUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-zinc-400 hover:text-white transition-colors"
                  >
                    Download
                  </a>
                  <button
                    onClick={handleClosePaper}
                    className="text-xs font-mono text-zinc-400 hover:text-white transition-colors"
                  >
                    [Close]
                  </button>
                </div>
              </div>

              {/* PDF Viewer */}
              <div className="flex-1 overflow-auto">
                <iframe
                  src={selectedPaper.pdfUrl}
                  className="w-full h-full border-none"
                  title={selectedPaper.title}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
