'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, ExternalLink } from 'lucide-react'

interface PDFModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  authors: string
  date: string
  description: string
  pdfUrl: string
  downloadUrl?: string
  externalUrl?: string
}

export function PDFModal({
  isOpen,
  onClose,
  title,
  authors,
  date,
  description,
  pdfUrl,
  downloadUrl,
  externalUrl,
}: PDFModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-xl border border-white/10 shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10 bg-slate-900/50 backdrop-blur-sm">
                <div className="flex-1">
                  <h2 className="text-xl md:text-2xl font-bold text-white mb-2 leading-tight pr-8">
                    {title}
                  </h2>
                  <p className="text-sm text-white/60 font-light">
                    {authors}
                  </p>
                  <p className="text-xs text-white/40 font-mono tracking-wider mt-1">
                    {date}
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="flex-shrink-0 p-2 rounded-lg hover:bg-white/10 transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5 text-white/60 hover:text-white" />
                </motion.button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {/* PDF Preview */}
                <div className="p-6 border-b border-white/10">
                  <div className="aspect-[8.5/11] bg-white rounded-lg overflow-hidden shadow-xl">
                    <iframe
                      src={`${pdfUrl}#toolbar=0&navpanes=0`}
                      className="w-full h-full"
                      title={title}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white/80 uppercase tracking-wider mb-3">
                      Abstract
                    </h3>
                    <p className="text-sm text-white/70 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex gap-3 p-6 border-t border-white/10 bg-slate-900/50 backdrop-blur-sm">
                <motion.a
                  href={downloadUrl || pdfUrl}
                  download
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-cyan-500/20 border border-cyan-500/50 rounded-lg text-white hover:bg-cyan-500/30 hover:border-cyan-400 transition-all duration-300 font-mono text-sm font-semibold"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </motion.a>
                {externalUrl && (
                  <motion.a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 border border-white/20 rounded-lg text-white hover:bg-white/10 hover:border-white/40 transition-all duration-300 font-mono text-sm font-semibold"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View Paper
                  </motion.a>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
