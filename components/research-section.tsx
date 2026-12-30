'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BounceLetters, Pop, Sparkle, Stagger, StaggerItem } from '@/components/brutal/ui'

interface Paper {
  id: string
  category: string
  date: string
  title: string
  abstract: string
  author?: string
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
    author: 'Ansh Chhari',
    tags: ['#AWQ', '#GPTQ', '#PostTrainingQuantization', '#vLLM', '#RTX4090', '#HumanEval', '#MMLU'],
    pdfUrl: 'https://drive.google.com/file/d/1sblkauILH9eMorbZq_56Ry6tOW8HFf_s/view?usp=sharing',
    status: 'published',
  },
  {
    id: 'ternary-relational-networks',
    category: 'AI / ML & Architecture',
    date: 'November 30, 2026',
    title: 'Ternary Relational Networks (TRN) & Context-Gated Signed Evidence Units',
    abstract:
      'A neural network primitive and architecture modeling higher-order ternary relationships and context-gated signed evidence units in PyTorch.',
    author: 'Ansh Chhari',
    tags: ['#TRN', '#TernaryRelationalNetworks', '#PyTorch'],
    pdfUrl: 'https://drive.google.com/file/d/1s1ILKt99YiFknpOYXNuV0xLY4pU-zD9K/view?usp=sharing',
    status: 'published',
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

  return (
    <>
      <section id="research" className="flex flex-col gap-4 lg:gap-6">
        {/* Section heading */}
        <Pop className="nb-card nb-title-panel nb-shadow relative grid gap-4 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="nb-kicker text-[var(--nb-title-accent)]">Research archive · Field notes</p>
            <h2 className="nb-display mt-2 text-4xl sm:text-5xl md:text-7xl"><BounceLetters text="Research papers" delay={0.15} /></h2>
          </div>
          <p className="nb-kicker hidden border-l border-white/50 pl-5 text-right md:block">Studies<br />&amp; experiments</p>
        </Pop>

        {/* Papers grid */}
        <Stagger className="space-y-6">
          {papers.map((paper, idx) => (
            <StaggerItem key={idx} className="group">
              {/* Paper card */}
              <div className="nb-card nb-shadow">
                <div className="nb-line-b nb-pink flex flex-wrap items-center gap-x-2 gap-y-1 px-5 py-2 md:px-7"><span className="nb-kicker text-[var(--nb-red)]">Research record</span><span aria-hidden="true">/</span><span className="nb-kicker">{paper.category}</span><span aria-hidden="true">/</span><span className="nb-kicker">{paper.date}</span></div>
                {/* Title */}
                <h3 className="nb-display p-5 text-2xl leading-[1.05] md:p-7 md:text-4xl">
                  {paper.title}
                </h3>
                {paper.author && (
                  <div className="px-5 pb-5 md:px-7">
                    <p className="nb-kicker">{paper.author}</p>
                    <p className="mt-2">{paper.abstract}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="nb-line-t flex flex-col gap-3 p-5 sm:flex-row md:px-7">
                  {paper.status === 'published' ? (
                    <>
                      <motion.a
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        href={paper.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nb-pill nb-yellow flex-1 sm:flex-none"
                      >
                        View Paper
                      </motion.a>
                      <motion.a
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        href={paper.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nb-pill flex-1 text-center sm:flex-none"
                      >
                        Download PDF
                      </motion.a>
                    </>
                  ) : (
                    <>
                      <button disabled className="nb-pill flex-1 cursor-not-allowed opacity-50 sm:flex-none">View Paper</button>
                      <button disabled className="nb-pill flex-1 cursor-not-allowed text-center opacity-50 sm:flex-none">Download PDF</button>
                    </>
                  )}
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* PDF Modal */}
      <AnimatePresence>
        {isModalOpen && selectedPaper && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-sm"
            onClick={handleClosePaper}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="nb-card flex h-[80vh] w-full max-w-4xl flex-col shadow-[3px_3px_0_var(--nb-shadow)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="nb-line-b nb-teal flex items-center justify-between px-6 py-4">
                <div className="flex-1">
                  <h2 className="nb-kicker truncate">{selectedPaper.title}</h2>
                </div>
                <div className="ml-4 flex items-center gap-3">
                  <a href={selectedPaper.pdfUrl} download target="_blank" rel="noopener noreferrer" className="nb-kicker underline underline-offset-4">Download</a>
                  <button onClick={handleClosePaper} className="nb-kicker underline underline-offset-4">[Close]</button>
                </div>
              </div>

              {/* PDF Viewer */}
              <div className="flex-1 overflow-auto">
                <iframe src={selectedPaper.pdfUrl} className="h-full w-full border-none" title={selectedPaper.title} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
