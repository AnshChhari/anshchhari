"use client"

export function TickerFooter() {
  const items = [
    "SYSTEM: STABLE",
    "KERNEL: 6.x_UBUNTU",
    "ENGINE: RAPTOR_V3_FFSC",
    "MODEL: CLAUDE_3.5_SONNET",
    "@ANSHCHHARI1",
  ]

  // Duplicate for seamless loop
  const tickerContent = [...items, ...items]

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/5 bg-black/80 backdrop-blur-sm">
      <div className="overflow-hidden py-3">
        <div className="animate-ticker flex whitespace-nowrap">
          {tickerContent.map((item, index) => (
            <span
              key={index}
              className="mx-8 font-mono text-xs tracking-widest text-muted-foreground"
            >
              [ {item} ]
            </span>
          ))}
        </div>
      </div>
    </footer>
  )
}
