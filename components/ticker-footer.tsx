'use client'

import { motion } from 'framer-motion'

export function TickerFooter() {
  const currentYear = new Date().getFullYear()

  const socialLinks = [
    { label: 'Twitter', href: 'https://twitter.com' },
    { label: 'GitHub', href: 'https://github.com' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
    { label: 'Instagram', href: 'https://instagram.com/anshchhari1' },
  ]

  return (
    <footer id="contact" className="relative border-t border-white/10 bg-gradient-to-t from-black via-black/50 to-black/0">
      <div className="max-w-7xl mx-auto px-6 py-20">
        {/* Main footer content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Left section - Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h3 className="text-lg font-semibold text-white mb-4">Ansh Chhari</h3>
            <p className="text-white/60 font-light leading-relaxed">
              Exploring the intersection of medicine, technology, and the future.
            </p>
          </motion.div>

          {/* Center section - Quick links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
          >
            <h4 className="text-sm font-semibold text-white/80 mb-4 uppercase tracking-wider">
              Navigation
            </h4>
            <nav className="space-y-2 text-sm">
              {[{ label: 'Research', href: '#research' }, { label: 'Home', href: '#' }].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-white/60 hover:text-cyan-400 transition-colors duration-300"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </motion.div>

          {/* Right section - Social links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <h4 className="text-sm font-semibold text-white/80 mb-4 uppercase tracking-wider">
              Connect
            </h4>
            <div className="space-y-2 text-sm">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/60 hover:text-white transition-colors duration-300 flex items-center gap-2"
                >
                  {link.label}
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4m-4-6l6-6m0 0V5m0-6h-6"
                    />
                  </svg>
                </a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

        {/* Bottom footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-white/50"
        >
          <p>Built with curiosity, caffeine and cinematic obsession.</p>
          <p>&copy; {currentYear} Ansh Chhari. All rights reserved.</p>
        </motion.div>
      </div>
    </footer>
  )
}
