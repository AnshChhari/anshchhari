"use client"

export function Hero() {
  const name = "Ansh Chhari"
  const letters = name.split("")

  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-20">
      {/* Kinetic Reveal Name */}
      <div className="kinetic-reveal mb-8">
        <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-mono font-bold tracking-tight">
          {letters.map((letter, index) => (
            <span
              key={index}
              className={`inline-block stagger-${index + 1} bg-gradient-to-b from-[#e5e5e5] via-[#a3a3a3] to-[#525252] bg-clip-text text-transparent`}
              style={{
                letterSpacing: "0.1em",
              }}
            >
              {letter === " " ? "\u00A0" : letter}
            </span>
          ))}
        </h1>
      </div>

      {/* Sub-headline */}
      <div className="kinetic-reveal">
        <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground font-light tracking-wide text-center max-w-2xl">
          <span className="stagger-10">
            Architecting at the edge of Propulsion & Intelligence.
          </span>
        </p>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-fade-in-up animation-delay-500">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground tracking-widest uppercase">
            Scroll
          </span>
          <div className="w-px h-12 bg-gradient-to-b from-muted-foreground to-transparent" />
        </div>
      </div>
    </section>
  )
}
