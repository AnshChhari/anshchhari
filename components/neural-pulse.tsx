"use client"

export function NeuralPulse() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg
        viewBox="0 0 200 200"
        className="w-32 h-32"
        fill="none"
      >
        {/* Central node */}
        <circle
          cx="100"
          cy="100"
          r="12"
          className="fill-white/10 stroke-white/60"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          r="6"
          className="fill-white/30 animate-neural-pulse"
        />

        {/* Outer ring nodes */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 45 * Math.PI) / 180
          const x = 100 + Math.cos(angle) * 60
          const y = 100 + Math.sin(angle) * 60
          return (
            <g key={i}>
              {/* Connection line */}
              <line
                x1="100"
                y1="100"
                x2={x}
                y2={y}
                className="stroke-white/20"
                strokeWidth="0.5"
                strokeDasharray="2 4"
              />
              {/* Node */}
              <circle
                cx={x}
                cy={y}
                r="5"
                className="fill-white/5 stroke-white/40"
                strokeWidth="0.5"
              />
              <circle
                cx={x}
                cy={y}
                r="2"
                className="fill-white/20 animate-neural-pulse"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            </g>
          )
        })}

        {/* Secondary connections */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle1 = (i * 45 * Math.PI) / 180
          const angle2 = ((i + 1) * 45 * Math.PI) / 180
          const x1 = 100 + Math.cos(angle1) * 60
          const y1 = 100 + Math.sin(angle1) * 60
          const x2 = 100 + Math.cos(angle2) * 60
          const y2 = 100 + Math.sin(angle2) * 60
          return (
            <line
              key={`secondary-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className="stroke-white/10"
              strokeWidth="0.5"
            />
          )
        })}

        {/* Pulse rings */}
        <circle
          cx="100"
          cy="100"
          r="30"
          className="stroke-white/10 animate-neural-pulse"
          strokeWidth="0.5"
          fill="none"
        />
        <circle
          cx="100"
          cy="100"
          r="45"
          className="stroke-white/5 animate-neural-pulse"
          strokeWidth="0.5"
          fill="none"
          style={{ animationDelay: "0.5s" }}
        />
      </svg>
    </div>
  )
}
