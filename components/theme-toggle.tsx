'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const isDark = resolvedTheme === 'dark'
  const label = mounted ? `Switch to ${isDark ? 'light' : 'dark'} mode` : 'Toggle color theme'

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="nb-focus group relative inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[var(--nb-ink)] bg-[var(--nb-paper)] text-[var(--nb-ink)] shadow-[2px_2px_0_var(--nb-shadow)] transition-colors hover:border-[var(--nb-phosphor)] hover:text-[var(--nb-phosphor)] motion-reduce:transition-none"
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[var(--nb-phosphor)] opacity-0 transition-opacity group-hover:opacity-100" />
      {mounted && isDark ? <Sun aria-hidden="true" className="size-5 transition-transform duration-500 group-hover:rotate-90" /> : <Moon aria-hidden="true" className="size-5 transition-transform duration-500 group-hover:-rotate-12" />}
      <span className="sr-only">{label}</span>
    </button>
  )
}
