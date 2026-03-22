"use client"

export function TickerFooter() {
  const items = [
    "KERNEL: 6.x_UBUNTU",
    "ENGINE: RAPTOR_V3_FFSC",
    "MODEL: CLAUDE_3.5_SONNET",
    "@ANSHCHHARI1",
  ]

  // Duplicate for seamless loop
  const tickerContent = [...items, ...items, ...items, ...items]

  return (
    <footer className="fixed bottom-14 md:bottom-0 left-0 right-0 z-30 border-t border-border bg-background/90 backdrop-blur-sm md:left-16 lg:left-20">
      <div className="overflow-hidden py-2 sm:py-3">
        <div className="animate-ticker flex whitespace-nowrap">
          {tickerContent.map((item, index) => (
            <span
              key={index}
              className="mx-4 sm:mx-6 font-mono text-[10px] sm:text-xs tracking-wider text-muted-foreground"
            >
              [ {item} ]
            </span>
          ))}
        </div>
      </div>
    </footer>
  )
}
