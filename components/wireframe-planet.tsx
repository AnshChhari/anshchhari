"use client"

import { useEffect, useRef } from "react"

export function WireframePlanet() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const size = 200
    canvas.width = size
    canvas.height = size

    let rotation = 0
    let animationId: number

    const drawPlanet = () => {
      ctx.clearRect(0, 0, size, size)
      
      const centerX = size / 2
      const centerY = size / 2
      const radius = 70

      // Outer glow
      const gradient = ctx.createRadialGradient(centerX, centerY, radius * 0.8, centerX, centerY, radius * 1.5)
      gradient.addColorStop(0, "rgba(99, 102, 241, 0.1)")
      gradient.addColorStop(1, "rgba(99, 102, 241, 0)")
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius * 1.5, 0, Math.PI * 2)
      ctx.fillStyle = gradient
      ctx.fill()

      // Draw longitude lines (vertical)
      ctx.strokeStyle = "rgba(99, 102, 241, 0.6)"
      ctx.lineWidth = 1

      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI + rotation
        ctx.beginPath()
        
        for (let j = 0; j <= 32; j++) {
          const phi = (j / 32) * Math.PI
          const x = centerX + radius * Math.sin(phi) * Math.cos(angle)
          const y = centerY + radius * Math.cos(phi)
          
          if (j === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.stroke()
      }

      // Draw latitude lines (horizontal)
      for (let i = 1; i < 6; i++) {
        const phi = (i / 6) * Math.PI
        const latRadius = radius * Math.sin(phi)
        const y = centerY + radius * Math.cos(phi)
        
        ctx.beginPath()
        ctx.ellipse(centerX, y, latRadius, latRadius * 0.3, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Equator (highlighted)
      ctx.strokeStyle = "rgba(99, 102, 241, 0.9)"
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.ellipse(centerX, centerY, radius, radius * 0.3, 0, 0, Math.PI * 2)
      ctx.stroke()

      // Orbiting satellite
      const orbitRadius = radius + 20
      const satelliteAngle = rotation * 3
      const satelliteX = centerX + orbitRadius * Math.cos(satelliteAngle)
      const satelliteY = centerY + orbitRadius * 0.3 * Math.sin(satelliteAngle)

      // Only draw if on visible side
      if (Math.sin(satelliteAngle) > -0.3) {
        ctx.fillStyle = "#ffffff"
        ctx.beginPath()
        ctx.arc(satelliteX, satelliteY, 3, 0, Math.PI * 2)
        ctx.fill()

        // Satellite trail
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)"
        ctx.lineWidth = 1
        ctx.setLineDash([2, 4])
        ctx.beginPath()
        ctx.ellipse(centerX, centerY, orbitRadius, orbitRadius * 0.3, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
      }

      rotation += 0.005
      animationId = requestAnimationFrame(drawPlanet)
    }

    drawPlanet()

    return () => cancelAnimationFrame(animationId)
  }, [])

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full max-w-[200px] max-h-[200px] mx-auto"
    />
  )
}
