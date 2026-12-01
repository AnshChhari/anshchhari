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
      className="nb-focus fixed bottom-4 right-3 top-auto z-[60] grid size-12 translate-y-0 place-items-center rounded-full border-2 border-[var(--nb-ink)] bg-[var(--nb-paper)] text-[var(--nb-ink)] shadow-[3px_3px_0_var(--nb-shadow)] transition-colors hover:bg-[var(--nb-yellow)] motion-reduce:transition-none sm:bottom-auto sm:right-5 sm:top-1/2 sm:-translate-y-1/2"
    >
      {mounted && isDark ? <Sun aria-hidden="true" className="size-5" /> : <Moon aria-hidden="true" className="size-5" />}
      <span className="sr-only">{label}</span>
    </button>
  )
}
