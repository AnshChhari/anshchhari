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
      className="nb-focus inline-flex size-11 shrink-0 items-center justify-center rounded-sm border-2 border-[var(--nb-ink)] bg-[var(--nb-paper)] text-[var(--nb-ink)] shadow-[2px_2px_0_var(--nb-shadow)] transition-colors hover:bg-[var(--nb-yellow)] motion-reduce:transition-none"
    >
      {mounted && isDark ? <Sun aria-hidden="true" className="size-5" /> : <Moon aria-hidden="true" className="size-5" />}
      <span className="sr-only">{label}</span>
    </button>
  )
}
