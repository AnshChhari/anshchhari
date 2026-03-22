"use client"

const timelineItems = [
  { 
    era: "1957-1990s", 
    title: "The Beginning",
    description: "Scientists built the first artificial neurons. They could do simple things, but not much more."
  },
  { 
    era: "2012", 
    title: "Deep Learning Arrives",
    description: "A neural network called AlexNet crushed an image recognition competition. The AI era truly began."
  },
  { 
    era: "2017", 
    title: "Transformers",
    description: "Google invented a new architecture that could understand context. This powers ChatGPT and most modern AI."
  },
  { 
    era: "2023-Now", 
    title: "Reasoning AI",
    description: "Models like GPT-4 and Claude can now think step-by-step, solve problems, and explain their reasoning."
  },
]

export function NeuralSection() {
  return (
    <section id="neural" className="px-5 sm:px-6 lg:px-8 py-20 sm:py-28">
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="mb-10 sm:mb-14">
          <span className="inline-block px-3 py-1 text-xs font-sans tracking-wider bg-primary/10 text-primary rounded-full mb-4">
            Artificial Intelligence
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold tracking-tight text-foreground mb-4 text-balance">
            How AI Learned to Think
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
            From simple pattern matching to complex reasoning, here's the journey of artificial intelligence.
          </p>
        </div>

        {/* Timeline */}
        <div className="space-y-4 mb-8">
          {timelineItems.map((item, index) => (
            <div 
              key={index}
              className="relative bg-card rounded-xl border border-border p-5 sm:p-6 card-glow"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6">
                <div className="text-sm font-sans font-medium text-primary shrink-0 sm:w-28">
                  {item.era}
                </div>
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-sans font-semibold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* What This Means */}
        <div className="bg-card rounded-xl border border-border p-5 sm:p-6 card-glow">
          <h3 className="text-lg sm:text-xl font-sans font-semibold text-foreground mb-4">
            What This Means For Us
          </h3>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-5">
            We're at a point where AI can genuinely help us solve problems, write code, explain complex topics, 
            and even assist in scientific research. The tools available today would have seemed like science 
            fiction just a few years ago.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-secondary/50 rounded-lg">
              <div className="text-sm font-medium text-foreground mb-1">Open Models</div>
              <div className="text-xs text-muted-foreground">Llama, Mistral, Qwen - free for anyone to use</div>
            </div>
            <div className="p-4 bg-secondary/50 rounded-lg">
              <div className="text-sm font-medium text-foreground mb-1">Commercial AI</div>
              <div className="text-xs text-muted-foreground">GPT-4, Claude, Gemini - powerful reasoning tools</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
