'use client'

import { useId, type CSSProperties } from 'react'

type GlitchTag = 'span' | 'strong' | 'em'

/**
 * Chromatic-split glitch text, the same treatment as the hero name.
 * `strong` runs larger, more frequent bursts; `hover` stays quiet until
 * hovered or focused. A per-instance negative delay keeps neighbours from
 * glitching in unison.
 */
export function GlitchText({
  text,
  className = '',
  variant = 'soft',
  hover = false,
  as: Tag = 'span',
}: {
  text: string
  className?: string
  variant?: 'soft' | 'strong'
  hover?: boolean
  as?: GlitchTag
}) {
  const id = useId()
  let hash = 0
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  const cycle = variant === 'strong' ? 4.6 : 6.5
  const delay = -((hash % 100) / 100) * cycle
  const classes = ['glitch-text', variant === 'strong' ? 'glitch-strong' : '', hover ? 'glitch-hover' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag className={classes} data-text={text} style={{ '--glitch-delay': `${delay.toFixed(2)}s` } as CSSProperties}>
      {text}
    </Tag>
  )
}
