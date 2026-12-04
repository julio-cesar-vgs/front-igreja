'use client'

import { cn } from '@/lib/utils'
import { Home, Users, Church, Wallet, Menu } from 'lucide-react'

interface BottomNavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

const tabs = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'cultos', label: 'Cultos', icon: Church },
  { id: 'membros', label: 'Membros', icon: Users },
  { id: 'financeiro', label: 'Financeiro', icon: Wallet },
  { id: 'menu', label: 'Menu', icon: Menu },
]

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  return (
    <nav
      aria-label="Navegação principal"
      data-no-print="true"
      className="sticky bottom-0 left-0 right-0 z-20 shrink-0 bg-card/95 backdrop-blur border-t border-border pb-[env(safe-area-inset-bottom,0.5rem)]"
    >
      <div className="flex items-center justify-around px-2 py-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl min-w-[64px] min-h-[52px]',
                'transition-[color,background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-95',
                isActive
                  ? 'text-primary bg-primary/10 font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/60 font-medium',
              )}
            >
              <Icon aria-hidden="true" className="w-5 h-5" />
              <span className="text-xs leading-none">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
