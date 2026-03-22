"use client"

export function PropulsionSection() {
  return (
    <section id="propulsion" className="px-5 sm:px-6 lg:px-8 py-20 sm:py-28 bg-card/30">
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="mb-10 sm:mb-14">
          <span className="inline-block px-3 py-1 text-xs font-sans tracking-wider bg-primary/10 text-primary rounded-full mb-4">
            Rocket Engines
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold tracking-tight text-foreground mb-4 text-balance">
            How SpaceX's Engines Work
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
            The Raptor engine represents one of the most advanced propulsion systems ever built. Here's what makes it special.
          </p>
        </div>

        {/* Technical Content */}
        <div className="space-y-5 sm:space-y-6">
          {/* Simple Explanation */}
          <div className="bg-card rounded-xl border border-border p-5 sm:p-6 card-glow">
            <h3 className="text-lg sm:text-xl font-sans font-semibold text-foreground mb-3">
              The Simple Version
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Most rocket engines waste some fuel just to run their pumps. SpaceX's Raptor engine captures 
              100% of that energy by feeding everything back into the main engine. It's like the difference 
              between a car that throws away some fuel vs one that uses every drop.
            </p>
          </div>

          {/* Comparison */}
          <div className="bg-card rounded-xl border border-border p-5 sm:p-6 card-glow">
            <h3 className="text-lg sm:text-xl font-sans font-semibold text-foreground mb-4">
              Old vs New
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-secondary/50 rounded-lg">
                <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Falcon 9 (Merlin)</div>
                <div className="text-base font-sans font-medium text-foreground mb-1">Open-Cycle</div>
                <div className="text-sm text-muted-foreground">Some exhaust dumped overboard</div>
              </div>
              <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                <div className="text-xs text-primary mb-2 uppercase tracking-wide">Starship (Raptor)</div>
                <div className="text-base font-sans font-medium text-foreground mb-1">Full-Flow</div>
                <div className="text-sm text-muted-foreground">100% of fuel energy captured</div>
              </div>
            </div>
          </div>

          {/* Key Stats */}
          <div className="bg-card rounded-xl border border-border p-5 sm:p-6 card-glow">
            <h3 className="text-lg sm:text-xl font-sans font-semibold text-foreground mb-4">
              Raptor 3 by the Numbers
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-secondary/30 rounded-lg">
                <div className="text-2xl sm:text-3xl font-bold text-foreground">330</div>
                <div className="text-xs text-muted-foreground mt-1">bar pressure</div>
              </div>
              <div className="text-center p-3 bg-secondary/30 rounded-lg">
                <div className="text-2xl sm:text-3xl font-bold text-foreground">280+</div>
                <div className="text-xs text-muted-foreground mt-1">tons thrust</div>
              </div>
              <div className="text-center p-3 bg-secondary/30 rounded-lg">
                <div className="text-2xl sm:text-3xl font-bold text-foreground">CH4</div>
                <div className="text-xs text-muted-foreground mt-1">methane fuel</div>
              </div>
              <div className="text-center p-3 bg-secondary/30 rounded-lg">
                <div className="text-2xl sm:text-3xl font-bold text-foreground">LOX</div>
                <div className="text-xs text-muted-foreground mt-1">oxygen</div>
              </div>
            </div>
          </div>

          {/* Why It Matters */}
          <div className="bg-card rounded-xl border border-border p-5 sm:p-6 card-glow">
            <h3 className="text-lg sm:text-xl font-sans font-semibold text-foreground mb-3">
              Why This Matters
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Methane can be made on Mars using local resources. By designing an engine that runs on methane, 
              SpaceX is building hardware that could one day refuel on another planet. This is how you make 
              humans a multi-planetary species.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
