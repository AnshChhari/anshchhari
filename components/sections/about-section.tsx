"use client"

import { Rocket, Brain, Satellite } from "lucide-react"

const interests = [
  {
    icon: Rocket,
    title: "Propulsion Systems",
    description: "Fascinated by how rocket engines work - from the physics of combustion to the engineering of reusable systems like SpaceX's Raptor engines."
  },
  {
    icon: Brain,
    title: "Artificial Intelligence",
    description: "Following the evolution of AI from basic neural networks to today's reasoning models. Interested in how machines learn to think."
  },
  {
    icon: Satellite,
    title: "Global Connectivity",
    description: "Excited about projects like Starlink that are building the infrastructure to connect everyone on Earth through space-based networks."
  }
]

export function AboutSection() {
  return (
    <section id="about" className="px-5 sm:px-6 lg:px-8 py-20 sm:py-28">
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="mb-10 sm:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold tracking-tight text-foreground mb-4 text-balance">
            What I'm Interested In
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
            I believe understanding technology helps us shape a better future. Here's what captures my attention.
          </p>
        </div>

        {/* Interest Cards */}
        <div className="grid gap-4 sm:gap-6">
          {interests.map((interest, index) => (
            <div 
              key={index}
              className="bg-card rounded-xl border border-border p-5 sm:p-6 card-glow"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <interest.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base sm:text-lg font-sans font-semibold text-foreground mb-2">
                    {interest.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {interest.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
