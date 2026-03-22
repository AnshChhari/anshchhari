"use client"

export function ConstellationSection() {
  return (
    <section className="min-h-screen px-4 sm:px-6 lg:px-8 py-16 md:py-24">
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="mb-8 sm:mb-12">
          <span className="inline-block px-3 py-1 text-xs font-mono tracking-wider bg-secondary text-muted-foreground rounded mb-4">
            CONSTELLATION
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-mono font-bold tracking-tight text-foreground mb-4">
            Starlink Architecture
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Building a deterministic, low-latency global mesh network in orbit.
          </p>
        </div>

        {/* V2 Mini Architecture */}
        <div className="space-y-6 sm:space-y-8">
          <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
            <h3 className="font-mono text-lg sm:text-xl font-semibold text-foreground mb-4">
              V2 Mini Architecture
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
              The V2 Mini satellites represent a significant upgrade in Starlink's constellation capabilities. 
              Each satellite is equipped with Inter-Satellite Laser Links (ISLLs) enabling direct communication 
              between satellites without ground relay dependency.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <div className="p-4 bg-secondary/50 rounded-lg">
                <div className="font-mono text-xs text-muted-foreground mb-2">DATA TRANSFER</div>
                <div className="font-mono text-sm text-foreground">Inter-Satellite Laser Links</div>
                <div className="text-xs text-muted-foreground mt-1">Vacuum-speed optical communication</div>
              </div>
              <div className="p-4 bg-secondary/50 rounded-lg">
                <div className="font-mono text-xs text-muted-foreground mb-2">BEAM STEERING</div>
                <div className="font-mono text-sm text-foreground">Phased Array</div>
                <div className="text-xs text-muted-foreground mt-1">No mechanical tracking required</div>
              </div>
            </div>
          </div>

          {/* ISLLs Deep Dive */}
          <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
            <h3 className="font-mono text-lg sm:text-xl font-semibold text-foreground mb-4">
              Inter-Satellite Laser Links
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
              ISLLs enable data to travel through the vacuum of space at the speed of light, which is 
              approximately 47% faster than fiber optic cables (where light travels through glass). 
              This creates routing advantages for long-distance data transmission.
            </p>
            
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <div className="font-mono text-sm text-foreground mb-2">Speed Advantage</div>
              <p className="text-xs text-muted-foreground">
                Light in vacuum: ~299,792 km/s vs Light in fiber: ~200,000 km/s
              </p>
              <div className="mt-3 font-mono text-xs text-primary">
                Result: Lower latency for intercontinental traffic
              </div>
            </div>
          </div>

          {/* Phased Array */}
          <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
            <h3 className="font-mono text-lg sm:text-xl font-semibold text-foreground mb-4">
              Phased Array Beamforming
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
              Traditional satellite dishes require mechanical gimbals to track satellites across the sky. 
              Starlink terminals use electronically steered phased arrays—thousands of tiny antennas whose 
              signals are precisely timed to form a beam that can be steered without any moving parts.
            </p>
            
            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-border">
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-foreground">0</div>
                <div className="text-xs text-muted-foreground font-mono">MOVING PARTS</div>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-foreground">ms</div>
                <div className="text-xs text-muted-foreground font-mono">BEAM STEERING</div>
              </div>
            </div>
          </div>

          {/* Goal */}
          <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
            <h3 className="font-mono text-lg font-semibold text-foreground mb-4">
              The Goal
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              A deterministic, low-latency global mesh network that can provide high-bandwidth internet 
              access anywhere on Earth. Each satellite acts as both a node and a router, creating 
              redundant paths for data and enabling automatic failover if satellites become unavailable.
            </p>
            
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 text-xs font-mono bg-secondary rounded text-muted-foreground">
                LEO ORBIT
              </span>
              <span className="px-3 py-1 text-xs font-mono bg-secondary rounded text-muted-foreground">
                550KM ALT
              </span>
              <span className="px-3 py-1 text-xs font-mono bg-secondary rounded text-muted-foreground">
                MESH NETWORK
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
