'use client'

import { useEffect, useRef } from 'react'

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor]'

/**
 * A field-console reticle that follows the pointer: a phosphor ring, a lagging
 * crosshair pair, and corner brackets that snap onto whatever interactive
 * element is hovered. Pointer-fine desktops only — touch and reduced-motion
 * visitors keep the native cursor.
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
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (coarsePointer || reduceMotion) return
    const root = rootRef.current
    if (!root) return

    document.documentElement.classList.add('cursor-hud-on')

    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ring = { ...pointer }
    const cross = { ...pointer }
    let locked: HTMLElement | null = null
    let lastReadout = 0
    let raf = 0

    const placeLock = () => {
      const lock = lockRef.current
      if (!lock || !locked) return
      const rect = locked.getBoundingClientRect()
      lock.style.width = `${Math.round(rect.width + 10)}px`
      lock.style.height = `${Math.round(rect.height + 10)}px`
      lock.style.transform = `translate3d(${Math.round(rect.left - 5)}px, ${Math.round(rect.top - 5)}px, 0)`
    }

    const writeReadout = (now: number) => {
      const el = readoutRef.current
      if (!el || now - lastReadout < 90) return
      lastReadout = now
      const x = String(Math.round(pointer.x)).padStart(4, '0')
      const y = String(Math.round(pointer.y)).padStart(4, '0')
      const label = locked
        ? locked.dataset.cursor || (locked.tagName === 'BUTTON' ? 'PRESS' : 'OPEN')
        : 'TRACK'
      el.textContent = `X ${x} · Y ${y} · ${label}`
    }

    const frame = (now: number) => {
      ring.x += (pointer.x - ring.x) * 0.2
      ring.y += (pointer.y - ring.y) * 0.2
      cross.x += (pointer.x - cross.x) * 0.45
      cross.y += (pointer.y - cross.y) * 0.45

      dotRef.current?.style.setProperty('transform', `translate3d(${pointer.x}px, ${pointer.y}px, 0)`)
      ringRef.current?.style.setProperty('transform', `translate3d(${ring.x}px, ${ring.y}px, 0)`)
      hLineRef.current?.style.setProperty('transform', `translate3d(0, ${cross.y}px, 0)`)
      vLineRef.current?.style.setProperty('transform', `translate3d(${cross.x}px, 0, 0)`)
      readoutRef.current?.style.setProperty('transform', `translate3d(${ring.x + 20}px, ${ring.y + 22}px, 0)`)
      writeReadout(now)
      raf = requestAnimationFrame(frame)
    }

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      root.dataset.active = 'true'
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(INTERACTIVE_SELECTOR) : null
      if (target !== locked) {
        locked = target
        root.dataset.hover = target ? 'true' : 'false'
      }
      placeLock()
    }

    const onPointerDown = (event: PointerEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      root.dataset.down = 'true'
      const ping = pingRef.current
      if (ping) {
        ping.style.left = `${event.clientX}px`
        ping.style.top = `${event.clientY}px`
        ping.dataset.fire = 'false'
        void ping.offsetWidth
        ping.dataset.fire = 'true'
      }
    }

    const onPointerUp = () => { root.dataset.down = 'false' }
    const onLeave = () => { root.dataset.active = 'false'; root.dataset.hover = 'false' }
    const onEnter = () => { root.dataset.active = 'true' }
    const onScroll = () => placeLock()

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', onPointerUp, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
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
