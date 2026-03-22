"use client"

import { Terminal, Rocket, Brain, Satellite } from "lucide-react"

interface SidebarNavProps {
  activeSection: string
  onSectionChange: (section: string) => void
}

const navItems = [
  { id: "terminal", label: "Terminal", icon: Terminal },
  { id: "propulsion", label: "Propulsion", icon: Rocket },
  { id: "neural", label: "Neural", icon: Brain },
  { id: "constellation", label: "Constellation", icon: Satellite },
]

export function SidebarNav({ activeSection, onSectionChange }: SidebarNavProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-16 lg:w-20 flex-col items-center justify-center gap-2 z-50 bg-background/80 backdrop-blur-sm border-r border-border">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`group relative flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 rounded-lg transition-all duration-300 ${
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
              aria-label={item.label}
            >
              <Icon className="w-5 h-5 lg:w-6 lg:h-6" strokeWidth={1.5} />
              
              {/* Tooltip */}
              <span className="absolute left-full ml-3 px-2 py-1 text-xs font-mono bg-secondary text-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {item.label}
              </span>
              
              {/* Active indicator */}
              {isActive && (
                <span className="absolute right-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-primary rounded-l" />
              )}
            </button>
          )
        })}
      </nav>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border safe-area-pb">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                onClick={() => onSectionChange(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? "text-primary" 
                    : "text-muted-foreground active:text-foreground"
                }`}
                aria-label={item.label}
              >
                <Icon className="w-5 h-5" strokeWidth={1.5} />
                <span className="text-[10px] font-mono tracking-wide">
                  {item.label.slice(0, 4).toUpperCase()}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
