"use client"

const timelineItems = [
  { 
    era: "1957-1990s", 
    title: "Perceptrons & Early Networks",
    description: "Single-layer networks with limited capabilities. The first glimpse of machine learning."
  },
  { 
    era: "2012", 
    title: "AlexNet & ImageNet",
    description: "Deep CNNs prove their worth. The ImageNet moment that kickstarted modern deep learning."
  },
  { 
    era: "2017", 
    title: "Attention Is All You Need",
    description: "The Transformer architecture emerges. Self-attention replaces recurrence and convolution."
  },
  { 
    era: "2020+", 
    title: "GPT & Decoder-Only Dominance",
    description: "Scaling laws prove out. Larger models with more compute yield better performance."
  },
  { 
    era: "2024+", 
    title: "Reasoning Paradigm",
    description: "Chain-of-Thought and o1/Claude models bridge probability and logical inference."
  },
]

export function NeuralSection() {
  return (
    <section className="min-h-screen px-4 sm:px-6 lg:px-8 py-16 md:py-24">
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="mb-8 sm:mb-12">
          <span className="inline-block px-3 py-1 text-xs font-mono tracking-wider bg-secondary text-muted-foreground rounded mb-4">
            NEURAL
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-mono font-bold tracking-tight text-foreground mb-4">
            AI Evolution
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Tracing the path from simple perceptrons to autonomous reasoning agents.
          </p>
        </div>

        {/* Timeline */}
        <div className="space-y-4 mb-10">
          {timelineItems.map((item, index) => (
            <div 
              key={index}
              className="relative bg-card rounded-lg border border-border p-4 sm:p-5 card-glow"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6">
                <div className="font-mono text-xs text-primary shrink-0 sm:w-24">
                  {item.era}
                </div>
                <div className="flex-1">
                  <h3 className="font-mono text-base sm:text-lg font-semibold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Current Focus */}
        <div className="bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
          <h3 className="font-mono text-lg sm:text-xl font-semibold text-foreground mb-4">
            The Reasoning Paradigm
          </h3>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">
            The current shift from raw probability to logical inference is perhaps the most significant 
            development since the Transformer. Models like o1 and Claude demonstrate Chain-of-Thought 
            reasoning, breaking complex problems into intermediate steps before arriving at conclusions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-secondary/50 rounded-lg">
              <div className="font-mono text-xs text-muted-foreground mb-2">OPEN-SOURCE</div>
              <div className="font-mono text-sm text-foreground mb-1">Llama 3, Mistral, Qwen</div>
              <div className="text-xs text-muted-foreground">Publicly available weights</div>
            </div>
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <div className="font-mono text-xs text-primary mb-2">CLOSED-SOURCE</div>
              <div className="font-mono text-sm text-foreground mb-1">GPT-4, Claude, Gemini</div>
              <div className="text-xs text-muted-foreground">Proprietary reasoning agents</div>
            </div>
          </div>
        </div>

        {/* Key Concepts */}
        <div className="mt-6 bg-card rounded-lg border border-border p-5 sm:p-6 card-glow">
          <h3 className="font-mono text-lg font-semibold text-foreground mb-4">
            Key Concepts
          </h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="font-mono text-primary text-sm shrink-0">01</span>
              <div>
                <span className="font-mono text-sm text-foreground">Scaling Laws</span>
                <p className="text-xs text-muted-foreground mt-1">More compute and data yields predictably better performance</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="font-mono text-primary text-sm shrink-0">02</span>
              <div>
                <span className="font-mono text-sm text-foreground">Chain-of-Thought</span>
                <p className="text-xs text-muted-foreground mt-1">Explicit reasoning steps before final output</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="font-mono text-primary text-sm shrink-0">03</span>
              <div>
                <span className="font-mono text-sm text-foreground">Agentic Architecture</span>
                <p className="text-xs text-muted-foreground mt-1">LLMs as reasoning cores for autonomous systems</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
