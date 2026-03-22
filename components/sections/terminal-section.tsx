"use client"

import { useEffect, useState } from "react"

const terminalLines = [
  { prompt: "> uname -a", output: "Ubuntu 24.04 LTS x86_64" },
  { prompt: "> orbital_status", output: "Nominal" },
  { prompt: "> current_focus", output: "Agentic Reasoning & FFSC Efficiency" },
]

export function TerminalSection() {
  const [displayedLines, setDisplayedLines] = useState<{ prompt: string; output: string; typing: boolean }[]>([])
  const [currentLineIndex, setCurrentLineIndex] = useState(0)
  const [currentCharIndex, setCurrentCharIndex] = useState(0)
  const [showOutput, setShowOutput] = useState(false)

  useEffect(() => {
    if (currentLineIndex >= terminalLines.length) {
      // Reset after all lines complete
      const timeout = setTimeout(() => {
        setDisplayedLines([])
        setCurrentLineIndex(0)
        setCurrentCharIndex(0)
        setShowOutput(false)
      }, 4000)
      return () => clearTimeout(timeout)
    }

    const currentLine = terminalLines[currentLineIndex]
    
    if (!showOutput) {
      // Typing the prompt
      if (currentCharIndex < currentLine.prompt.length) {
        const timeout = setTimeout(() => {
          setDisplayedLines(prev => {
            const newLines = [...prev]
            if (newLines.length <= currentLineIndex) {
              newLines.push({ prompt: "", output: "", typing: true })
            }
            newLines[currentLineIndex] = {
              ...newLines[currentLineIndex],
              prompt: currentLine.prompt.slice(0, currentCharIndex + 1),
              typing: true
            }
            return newLines
          })
          setCurrentCharIndex(prev => prev + 1)
        }, 50)
        return () => clearTimeout(timeout)
      } else {
        // Show output after prompt is complete
        const timeout = setTimeout(() => {
          setShowOutput(true)
        }, 300)
        return () => clearTimeout(timeout)
      }
    } else {
      // Display output and move to next line
      setDisplayedLines(prev => {
        const newLines = [...prev]
        newLines[currentLineIndex] = {
          prompt: currentLine.prompt,
          output: currentLine.output,
          typing: false
        }
        return newLines
      })
      
      const timeout = setTimeout(() => {
        setCurrentLineIndex(prev => prev + 1)
        setCurrentCharIndex(0)
        setShowOutput(false)
      }, 1500)
      return () => clearTimeout(timeout)
    }
  }, [currentLineIndex, currentCharIndex, showOutput])

  return (
    <section className="min-h-screen flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-16 md:py-0">
      <div className="max-w-2xl mx-auto w-full">
        {/* Name - Clean and humble */}
        <div className="mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-mono font-bold tracking-tight text-foreground mb-4">
            Ansh Chhari
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground font-sans leading-relaxed max-w-lg">
            Exploring the intersection of propulsion engineering and machine intelligence. 
            Learning, building, iterating.
          </p>
        </div>

        {/* Terminal Block */}
        <div className="bg-card rounded-lg border border-border p-4 sm:p-6 card-glow">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <span className="ml-2 text-xs font-mono text-muted-foreground">terminal</span>
          </div>
          
          <div className="font-mono text-sm sm:text-base space-y-3 min-h-[180px]">
            {displayedLines.map((line, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-primary">{line.prompt}</span>
                  {line.typing && (
                    <span className="w-2 h-4 bg-foreground terminal-cursor" />
                  )}
                </div>
                {line.output && (
                  <div className="text-muted-foreground pl-4">
                    {line.output}
                  </div>
                )}
              </div>
            ))}
            
            {currentLineIndex >= terminalLines.length && (
              <div className="flex items-center gap-2">
                <span className="text-primary">{">"}</span>
                <span className="w-2 h-4 bg-foreground terminal-cursor" />
              </div>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="https://www.instagram.com/anshchhari1/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 text-sm font-mono bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded transition-colors"
          >
            @anshchhari1
          </a>
          <span className="px-4 py-2 text-sm font-mono bg-card text-muted-foreground rounded border border-border">
            NEET Aspirant
          </span>
        </div>
      </div>
    </section>
  )
}
