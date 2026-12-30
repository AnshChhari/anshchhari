'use client'

import { useEffect, useRef } from 'react'

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor]'

/**
 * A field-console reticle that follows the pointer: a phosphor dot pinned
 * exactly to the cursor, a trailing ring and crosshair pair, and corner
 * brackets that snap onto whatever interactive element is hovered.
 *
 * Runs on the compositor-friendly path: the dot is written straight from the
 * pointer event, the trailing layers animate only while settling, hover is
 * detected through pointerover/pointerout (no closest() per move), and element
 * rects are cached instead of being measured every frame. Pointer-fine
 * desktops only — touch and reduced-motion visitors keep the native cursor.
 */
export function CursorHud() {
  const rootRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const ringRef = useRef<HTMLSpanElement>(null)
  const hLineRef = useRef<HTMLSpanElement>(null)
  const vLineRef = useRef<HTMLSpanElement>(null)
  const lockRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const pingRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = rootRef.current
    const dot = dotRef.current
    const ringEl = ringRef.current
    const hLine = hLineRef.current
    const vLine = vLineRef.current
    const lock = lockRef.current
    const readout = readoutRef.current
    const ping = pingRef.current
    if (!root || !dot || !ringEl || !hLine || !vLine || !lock || !readout) return

    document.documentElement.classList.add('cursor-hud-on')

    let px = window.innerWidth / 2
    let py = window.innerHeight / 2
    let rx = px
    let ry = py
    let cx = px
    let cy = py
    let active = false
    let raf = 0
    let scrollQueued = false
    let readoutAt = 0
    let readoutText = ''
    let locked: HTMLElement | null = null
    let lockedRect: DOMRect | null = null

    const writeDot = () => {
      dot.style.transform = `translate3d(${px}px, ${py}px, 0)`
    }

    const writeRing = () => {
      ringEl.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      hLine.style.transform = `translate3d(0, ${cy}px, 0)`
      vLine.style.transform = `translate3d(${cx}px, 0, 0)`
      readout.style.transform = `translate3d(${Math.round(rx + 20)}px, ${Math.round(ry + 22)}px, 0)`
    }

    const placeLock = () => {
      if (!locked) return
      const rect = lockedRect ?? locked.getBoundingClientRect()
      lockedRect = rect
      lock.style.width = `${Math.ceil(rect.width + 8)}px`
      lock.style.height = `${Math.ceil(rect.height + 8)}px`
      lock.style.transform = `translate3d(${Math.round(rect.left - 4)}px, ${Math.round(rect.top - 4)}px, 0)`
    }

    const writeReadout = (now: number, force = false) => {
      if (!force && now - readoutAt < 110) return
      readoutAt = now
      const label = locked ? locked.dataset.cursor || (locked.tagName === 'BUTTON' ? 'PRESS' : 'OPEN') : 'TRACK'
      const next = `X ${String(Math.round(px)).padStart(4, '0')} · Y ${String(Math.round(py)).padStart(4, '0')} · ${label}`
      if (next !== readoutText) {
        readoutText = next
        readout.textContent = next
      }
    }

    const tick = (now: number) => {
      raf = 0
      rx += (px - rx) * 0.34
      ry += (py - ry) * 0.34
      cx += (px - cx) * 0.6
      cy += (py - cy) * 0.6
      writeRing()
      const settled = Math.abs(px - rx) < 0.3 && Math.abs(py - ry) < 0.3 && Math.abs(px - cx) < 0.3 && Math.abs(py - cy) < 0.3
      writeReadout(now, settled)
      if (active && !settled) raf = requestAnimationFrame(tick)
    }

    const kick = () => {
      if (!raf && active) raf = requestAnimationFrame(tick)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      px = event.clientX
      py = event.clientY
      if (!active) {
        active = true
        root.dataset.active = 'true'
        rx = px
        ry = py
        cx = px
        cy = py
        writeRing()
      }
      // The dot is written synchronously so it never trails the hardware cursor.
      writeDot()
      kick()
    }

    const onPointerOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(INTERACTIVE_SELECTOR) : null
      if (target === locked) return
      locked = target
      lockedRect = target ? target.getBoundingClientRect() : null
      root.dataset.hover = target ? 'true' : 'false'
      if (target) placeLock()
    }

    const onScroll = () => {
      if (!locked || scrollQueued) return
      scrollQueued = true
      requestAnimationFrame(() => {
        scrollQueued = false
        if (!locked) return
        lockedRect = locked.getBoundingClientRect()
        placeLock()
      })
    }

    const onPointerDown = (event: PointerEvent) => {
      px = event.clientX
      py = event.clientY
      root.dataset.down = 'true'
      writeDot()
      if (ping) {
        ping.style.left = `${px}px`
        ping.style.top = `${py}px`
        ping.dataset.fire = 'false'
        requestAnimationFrame(() => {
          ping.dataset.fire = 'true'
        })
      }
      kick()
    }

    const onPointerUp = () => {
      root.dataset.down = 'false'
    }

    const onLeave = () => {
      active = false
      root.dataset.active = 'false'
      root.dataset.hover = 'false'
      locked = null
      lockedRect = null
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerover', onPointerOver, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', onPointerUp, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerover', onPointerOver)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.documentElement.classList.remove('cursor-hud-on')
    }
  }, [])

  return (
    <div ref={rootRef} aria-hidden="true" className="cursor-hud" data-active="false" data-hover="false" data-down="false">
      <span ref={hLineRef} className="cursor-hud__line cursor-hud__line--h" />
      <span ref={vLineRef} className="cursor-hud__line cursor-hud__line--v" />
      <div ref={lockRef} className="cursor-hud__lock">
        <span />
        <span />
        <span />
        <span />
      </div>
      <span ref={ringRef} className="cursor-hud__ring" />
      <span ref={dotRef} className="cursor-hud__dot" />
      <span ref={pingRef} className="cursor-hud__ping" />
      <span ref={readoutRef} className="cursor-hud__readout">
        X 0000 · Y 0000 · TRACK
      </span>
    </div>
  )
}
