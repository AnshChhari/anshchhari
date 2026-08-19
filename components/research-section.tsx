'use client'

import { useState } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'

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
    pdfUrl: 'https://drive.google.com/file/d/1sblkauILH9eMorbZq_56Ry6tOW8HFf_s/view?usp=sharing',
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
    pdfUrl: 'https://example.com/papers/ffsc.pdf',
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
    pdfUrl: 'https://example.com/papers/leo.pdf',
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

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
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
    <>
      <section id="research" className="relative py-16 md:py-24 px-4 md:px-6 overflow-hidden">
        <div className="max-w-5xl mx-auto">
          {/* Section heading */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 md:mb-20"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-mono text-white mb-3 tracking-tight">
              RESEARCH PAPERS
            </h2>
            <p className="text-sm md:text-base text-white/60 font-light tracking-wide">
              Technical investigations and peer-reviewed publications.
            </p>
          </motion.div>

          {/* Papers grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-6"
          >
            {papers.map((paper, idx) => (
              <motion.div key={idx} variants={cardVariants} className="group">
                {/* Paper card */}
                <div className="p-5 md:p-6 border border-white/10 group-hover:border-green-500/50 bg-gradient-to-br from-white/5 to-white/[0.02] hover:from-white/[0.08] hover:to-white/[0.04] transition-all duration-300 rounded-lg backdrop-blur-sm">
                  {/* Category & Status */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-xs font-mono text-green-400/80 tracking-widest uppercase px-2 py-1 border border-green-500/30 rounded-sm bg-green-500/10">
                      {paper.category}
                    </span>
                    {paper.status === 'draft' && (
                      <span className="text-xs font-mono text-amber-400/80 tracking-wider uppercase px-2 py-1 border border-amber-500/30 rounded-sm bg-amber-500/10">
                        In Progress
                      </span>
                    )}
                    {paper.status === 'published' && (
                      <span className="text-xs font-mono text-emerald-400/80 tracking-wider uppercase px-2 py-1 border border-emerald-500/30 rounded-sm bg-emerald-500/10">
                        Published
                      </span>
                    )}
                  </div>

                  {/* Date */}
                  <p className="text-xs font-mono text-white/50 tracking-wider uppercase mb-3">
                    {paper.date}
                  </p>

                  {/* Title */}
                  <h3 className="text-base md:text-lg font-bold text-white mb-4 leading-snug group-hover:text-green-300 transition-colors">
                    {paper.title}
                  </h3>

                  {/* Abstract */}
                  <p className="text-sm text-white/70 leading-relaxed mb-4 group-hover:text-white/80 transition-colors">
                    {paper.abstract}
                  </p>

                  {/* Tags */}
                  <div className="mb-5 flex flex-wrap gap-2">
                    {paper.tags.map((tag, tagIdx) => (
                      <span key={tagIdx} className="text-xs text-white/50 font-mono hover:text-green-400 transition-colors">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/10">
                    {paper.status === 'published' ? (
                      <>
                        <motion.a
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          href={paper.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-none border border-green-500/50 hover:border-green-400 text-xs font-mono py-2 px-4 uppercase tracking-widest text-green-300 hover:text-white hover:bg-green-500/10 transition-all duration-200 rounded"
                        >
                          View Paper
                        </motion.a>
                        <motion.a
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          href={paper.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-none border border-green-500/50 hover:border-green-400 text-xs font-mono py-2 px-4 uppercase tracking-widest text-green-300 hover:text-white hover:bg-green-500/10 transition-all duration-200 rounded text-center"
                        >
                          Download PDF
                        </motion.a>
                      </>
                    ) : (
                      <>
                        <button
                          disabled
                          className="flex-1 sm:flex-none border border-white/20 text-xs font-mono py-2 px-4 uppercase tracking-widest text-white/30 bg-white/[0.02] cursor-not-allowed rounded opacity-50"
                        >
                          View Paper
                        </button>
                        <button
                          disabled
                          className="flex-1 sm:flex-none border border-white/20 text-xs font-mono py-2 px-4 uppercase tracking-widest text-white/30 bg-white/[0.02] cursor-not-allowed rounded opacity-50 text-center"
                        >
                          Download PDF
                        </button>
                      </>
                    )}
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
