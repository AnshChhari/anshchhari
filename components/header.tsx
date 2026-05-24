'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'Interests', href: '#interests' },
    { label: 'Cinema', href: '#cinema' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ]

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`fixed left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        scrolled ? 'top-4' : 'top-6'
      }`}
    >
      <div
        className={`glass-thick rounded-full px-8 py-3 flex items-center gap-8 backdrop-blur-xl ${
          scrolled ? 'shadow-2xl' : 'shadow-lg'
        }`}
      >
        {navItems.map((item, idx) => (
          <motion.a
            key={idx}
            href={item.href}
            className="text-sm font-medium text-white/70 hover:text-white transition-colors duration-300"
            whileHover={{ y: -2 }}
          >
            {item.label}
          </motion.a>
        ))}
      </div>
    </motion.nav>
  )
}
