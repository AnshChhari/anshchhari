"use client"

import { useEffect, useRef } from "react"

export function CandlestickChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = 280
    const height = 160
    canvas.width = width
    canvas.height = height

    // Generate dynamic candlestick data
    const generateData = () => {
      const data: { open: number; close: number; high: number; low: number }[] = []
      let basePrice = 100

      for (let i = 0; i < 20; i++) {
        const change = (Math.random() - 0.48) * 15
        const open = basePrice
        const close = basePrice + change
        const high = Math.max(open, close) + Math.random() * 5
        const low = Math.min(open, close) - Math.random() * 5
        
        data.push({ open, close, high, low })
        basePrice = close
      }
      return data
    }

    let data = generateData()
    let offset = 0
    let animationId: number

    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)"
      ctx.fillRect(0, 0, width, height)

      // Find min/max for scaling
      const allPrices = data.flatMap((d) => [d.high, d.low])
      const minPrice = Math.min(...allPrices) - 5
      const maxPrice = Math.max(...allPrices) + 5
      const priceRange = maxPrice - minPrice

      const scaleY = (price: number) => 
        height - 20 - ((price - minPrice) / priceRange) * (height - 40)

      // Draw grid lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)"
      ctx.lineWidth = 1
      for (let i = 0; i < 5; i++) {
        const y = 20 + (i / 4) * (height - 40)
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }

      // Draw candlesticks
      const candleWidth = 8
      const spacing = 13

      data.forEach((candle, i) => {
        const x = 10 + i * spacing + offset
        if (x < -candleWidth || x > width + candleWidth) return

        const isGreen = candle.close > candle.open
        const color = isGreen ? "rgba(34, 197, 94, 0.9)" : "rgba(239, 68, 68, 0.9)"
        const glowColor = isGreen ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)"

        // Wick
        ctx.strokeStyle = color
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x + candleWidth / 2, scaleY(candle.high))
        ctx.lineTo(x + candleWidth / 2, scaleY(candle.low))
        ctx.stroke()

        // Body with glow
        const bodyTop = scaleY(Math.max(candle.open, candle.close))
        const bodyBottom = scaleY(Math.min(candle.open, candle.close))
        const bodyHeight = Math.max(bodyBottom - bodyTop, 2)

        // Glow effect
        ctx.shadowColor = glowColor
        ctx.shadowBlur = 8
        ctx.fillStyle = color
        ctx.fillRect(x, bodyTop, candleWidth, bodyHeight)
        ctx.shadowBlur = 0
      })

      // Moving line overlay
      ctx.strokeStyle = "rgba(99, 102, 241, 0.6)"
      ctx.lineWidth = 2
      ctx.beginPath()
      
      data.forEach((candle, i) => {
        const x = 10 + i * spacing + candleWidth / 2 + offset
        const y = scaleY((candle.open + candle.close) / 2)
        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      ctx.stroke()

      // Slow scroll
      offset -= 0.1
      if (offset < -spacing) {
        offset = 0
        data.shift()
        const lastPrice = data[data.length - 1].close
        const change = (Math.random() - 0.48) * 15
        const open = lastPrice
        const close = lastPrice + change
        data.push({
          open,
          close,
          high: Math.max(open, close) + Math.random() * 5,
          low: Math.min(open, close) - Math.random() * 5,
        })
      }

      animationId = requestAnimationFrame(draw)
    }

    draw()

    return () => cancelAnimationFrame(animationId)
  }, [])

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full"
      style={{ maxWidth: "280px", maxHeight: "160px" }}
    />
  )
}
