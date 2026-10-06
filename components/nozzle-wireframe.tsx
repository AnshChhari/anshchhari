"use client"

export function NozzleWireframe() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Blueprint grid background */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(100, 150, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100, 150, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      {/* 3D Nozzle wireframe */}
      <div 
        className="relative animate-nozzle-rotate"
        style={{
          transformStyle: 'preserve-3d',
          perspective: '1000px',
        }}
      >
        <svg
          viewBox="0 0 200 300"
          className="w-40 h-60"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.5"
        >
          {/* Nozzle bell shape - outer lines */}
          <path
            d="M60 40 Q50 100, 30 200 Q20 250, 10 280"
            className="text-white/40"
          />
          <path
            d="M140 40 Q150 100, 170 200 Q180 250, 190 280"
            className="text-white/40"
          />
          
          {/* Throat section */}
          <ellipse cx="100" cy="40" rx="40" ry="8" className="text-white/60" />
          <ellipse cx="100" cy="50" rx="35" ry="6" className="text-white/30" />
          
          {/* Exit plane */}
          <ellipse cx="100" cy="280" rx="90" ry="15" className="text-white/50" />
          <ellipse cx="100" cy="275" rx="85" ry="14" className="text-white/25" />
          
          {/* Internal flow lines */}
          <path
            d="M70 50 Q65 100, 50 180 Q40 230, 25 270"
            className="text-white/20"
            strokeDasharray="4 4"
          />
          <path
            d="M130 50 Q135 100, 150 180 Q160 230, 175 270"
            className="text-white/20"
            strokeDasharray="4 4"
          />
          
          {/* Center axis */}
          <line x1="100" y1="30" x2="100" y2="290" className="text-white/10" strokeDasharray="2 6" />
          
          {/* Cooling channel lines */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * 45 * Math.PI) / 180
            const x1 = 100 + Math.cos(angle) * 35
            const x2 = 100 + Math.cos(angle) * 80
            return (
              <line
                key={i}
                x1={x1}
                y1={50}
                x2={x2}
                y2={275}
                className="text-white/15"
                strokeDasharray="3 5"
              />
            )
          })}

          {/* Intermediate ellipses */}
          <ellipse cx="100" cy="100" rx="45" ry="8" className="text-white/20" />
          <ellipse cx="100" cy="160" rx="55" ry="10" className="text-white/20" />
          <ellipse cx="100" cy="220" rx="70" ry="12" className="text-white/20" />
        </svg>
      </div>

      {/* Glow effect */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-32 h-8 bg-gradient-to-t from-orange-500/20 to-transparent blur-xl" />
    </div>
  )
}
