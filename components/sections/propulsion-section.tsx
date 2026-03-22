"use client"

export function PropulsionSection() {
  return (
    <section className="min-h-screen px-4 sm:px-6 lg:px-8 py-16 md:py-24">
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="mb-8 sm:mb-12">
          <span className="inline-block px-3 py-1 text-xs font-mono tracking-wider bg-secondary text-muted-foreground rounded mb-4">
            PROPULSION
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-mono font-bold tracking-tight text-foreground mb-4">
            The Methalox Frontier
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Understanding the engineering behind modern rocket propulsion systems.
          </p>
        </div>

        {/* Technical Content */}
        <div className="space-y-6 sm:space-y-8">
          {/* Open Cycle vs FFSC */}
          <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
            <h3 className="font-mono text-lg sm:text-xl font-semibold text-foreground mb-4">
              Open-Cycle to Full-Flow Staged Combustion
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
              The transition from Open-Cycle engines like the Merlin (Falcon 9) to Full-Flow Staged Combustion (FFSC) 
              in Raptor (Starship) represents a fundamental shift in propulsion efficiency. The key difference lies 
              in how propellant energy is captured.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <div className="p-4 bg-secondary/50 rounded-lg">
                <div className="font-mono text-xs text-muted-foreground mb-2">MERLIN</div>
                <div className="font-mono text-sm text-foreground">Open-Cycle</div>
                <div className="text-xs text-muted-foreground mt-1">Gas-generator exhaust dumped overboard</div>
              </div>
              <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                <div className="font-mono text-xs text-primary mb-2">RAPTOR</div>
                <div className="font-mono text-sm text-foreground">FFSC</div>
                <div className="text-xs text-muted-foreground mt-1">100% propellant energy captured</div>
              </div>
            </div>
          </div>

          {/* Raptor 3 Deep Dive */}
          <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
            <h3 className="font-mono text-lg sm:text-xl font-semibold text-foreground mb-4">
              Raptor 3 Architecture
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
              Raptor 3 achieves 330-bar chamber pressure through the elimination of the gas-generator exhaust cycle. 
              Both preburners run fuel-rich (oxygen preburner) and oxidizer-rich (fuel preburner), driving their 
              respective turbopumps while feeding all combustion products into the main chamber.
            </p>
            
            {/* Key Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-foreground">330</div>
                <div className="text-xs text-muted-foreground font-mono">BAR PRESSURE</div>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-foreground">FFSC</div>
                <div className="text-xs text-muted-foreground font-mono">CYCLE TYPE</div>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-foreground">CH4</div>
                <div className="text-xs text-muted-foreground font-mono">FUEL</div>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-foreground">LOX</div>
                <div className="text-xs text-muted-foreground font-mono">OXIDIZER</div>
              </div>
            </div>
          </div>

          {/* Manufacturing Evolution */}
          <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
            <h3 className="font-mono text-lg sm:text-xl font-semibold text-foreground mb-4">
              Manufacturing Simplification
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              The deletion of external manifold complexity (often called "spaghetti") in Raptor 3 results in a 
              "hardened" engine mass. By integrating fluid pathways directly into the engine structure, SpaceX 
              reduces both manufacturing time and potential failure points while improving the thrust-to-weight ratio.
            </p>
            
            <div className="mt-4 p-3 bg-secondary/50 rounded font-mono text-xs text-muted-foreground">
              Key insight: Engineering is often about what you remove, not what you add.
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
