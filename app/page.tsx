"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { SidebarNav } from "@/components/sidebar-nav"
import { TerminalSection } from "@/components/sections/terminal-section"
import { PropulsionSection } from "@/components/sections/propulsion-section"
import { NeuralSection } from "@/components/sections/neural-section"
import { ConstellationSection } from "@/components/sections/constellation-section"
import { TickerFooter } from "@/components/ticker-footer"

export default function Home() {
  const [activeSection, setActiveSection] = useState("terminal")
  const [isTransitioning, setIsTransitioning] = useState(false)

  const handleSectionChange = (section: string) => {
    if (section === activeSection) return
    
    setIsTransitioning(true)
    setTimeout(() => {
      setActiveSection(section)
      setIsTransitioning(false)
    }, 150)
  }

  // Scroll to top when section changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [activeSection])

  const renderSection = () => {
    switch (activeSection) {
      case "terminal":
        return <TerminalSection />
      case "propulsion":
        return <PropulsionSection />
      case "neural":
        return <NeuralSection />
      case "constellation":
        return <ConstellationSection />
      default:
        return <TerminalSection />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar Navigation */}
      <SidebarNav 
        activeSection={activeSection} 
        onSectionChange={handleSectionChange} 
      />

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="md:ml-16 lg:ml-20 pt-14 sm:pt-16 pb-24 md:pb-16">
        <div 
          className={`transition-all duration-150 ${
            isTransitioning 
              ? "opacity-0 translate-y-2" 
              : "opacity-100 translate-y-0"
          }`}
        >
          {renderSection()}
        </div>
      </main>

      {/* Ticker Footer */}
      <TickerFooter />
    </div>
  )
}
