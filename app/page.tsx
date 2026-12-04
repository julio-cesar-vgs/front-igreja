'use client'

import React, { useEffect, useState, useCallback, useMemo } from 'react'
import { Loader2 } from 'lucide-react'
import { useUiPreferences } from '@/hooks/use-ui-preferences'
import { ResponsiveShell, type BreadcrumbItem } from '@/components/prototype/responsive-shell'
import { CommandPalette } from '@/components/prototype/command-palette'
import { ActionSheets, type QuickSheetKind } from '@/components/prototype/action-sheets'
import { LoginScreen } from '@/components/prototype/screens/login-screen'
import { DashboardScreen } from '@/components/prototype/screens/dashboard-screen'
import { CultosScreen } from '@/components/prototype/screens/cultos-screen'
import { CultoDetalheScreen } from '@/components/prototype/screens/culto-detalhe-screen'
import { MembrosScreen } from '@/components/prototype/screens/membros-screen'
import { MembroDetalheScreen } from '@/components/prototype/screens/membro-detalhe-screen'
import { FinanceiroScreen } from '@/components/prototype/screens/financeiro-screen'
import { ConferenciaScreen } from '@/components/prototype/screens/conferencia-screen'
import { BottomNavigation } from '@/components/prototype/bottom-navigation'

export type ScreenType =
  | 'login'
  | 'dashboard'
  | 'cultos'
  | 'culto-detalhe'
  | 'membros'
  | 'membro-detalhe'
  | 'financeiro'
  | 'conferencia'

const VALID_SCREENS = new Set<ScreenType>([
  'dashboard',
  'cultos',
  'culto-detalhe',
  'membros',
  'membro-detalhe',
  'financeiro',
  'conferencia',
])

const SCREEN_TITLES: Record<ScreenType, string> = {
  login: 'Acesso · Igreja Ipiranga',
  dashboard: 'Painel Operacional · Igreja Ipiranga',
  cultos: 'Cultos e Liturgia · Igreja Ipiranga',
  'culto-detalhe': 'Ficha do Culto · Igreja Ipiranga',
  membros: 'Membresia · Igreja Ipiranga',
  'membro-detalhe': 'Ficha Pastoral do Membro · Igreja Ipiranga',
  financeiro: 'Tesouraria e Livro-Caixa · Igreja Ipiranga',
  conferencia: 'Conferência 4 Olhos · Igreja Ipiranga',
}

function readScreenFromUrl(): ScreenType {
  if (typeof window === 'undefined') return 'dashboard'
  const raw = new URLSearchParams(window.location.search).get('view')
  if (raw && VALID_SCREENS.has(raw as ScreenType)) {
    return raw as ScreenType
  }
  return 'dashboard'
}

export default function WebAppPage() {
  const {
    isDark,
    highContrast,
    largeFont,
    toggleDark,
    toggleHighContrast,
    toggleLargeFont,
  } = useUiPreferences()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')
  const [privacyMode, setPrivacyMode] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [activeSheet, setActiveSheet] = useState<QuickSheetKind>(null)

  useEffect(() => {
    setCurrentScreen(readScreenFromUrl())
    const onPopState = () => {
      setCurrentScreen(readScreenFromUrl())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const syncScreen = useCallback((next: ScreenType) => {
    setCurrentScreen(next)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      if (next === 'dashboard') {
        url.searchParams.delete('view')
      } else {
        url.searchParams.set('view', next)
      }
      window.history.pushState({}, '', url.toString())
    }
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    const activeKey = isAuthenticated ? currentScreen : 'login'
    document.title = SCREEN_TITLES[activeKey]
  }, [currentScreen, isAuthenticated])

  useEffect(() => {
    const controller = new AbortController()

    async function validateSession() {
      try {
        const res = await fetch('/api/proxy/auth/me', {
          method: 'GET',
          credentials: 'same-origin',
          signal: controller.signal,
        })

        if (res.ok) {
          setIsAuthenticated(true)
          return
        }

        if (res.status === 401) {
          const refreshRes = await fetch('/api/auth/refresh', {
            method: 'POST',
            credentials: 'same-origin',
            signal: controller.signal,
          })
          if (refreshRes.ok) {
            setIsAuthenticated(true)
            return
          }
        }

        setIsAuthenticated(false)
      } catch {
        if (!controller.signal.aborted) {
          setIsAuthenticated(false)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsCheckingSession(false)
        }
      }
    }

    validateSession()
    return () => controller.abort()
  }, [])

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      })
    } finally {
      setIsAuthenticated(false)
      syncScreen('dashboard')
    }
  }, [syncScreen])

  const handleNavigate = useCallback(
    (screen: string) => {
      if (screen === 'login') {
        void handleLogout()
        return
      }
      if (
        screen === 'novo-culto' ||
        screen === 'novo-membro' ||
        screen === 'registrar-dizimo' ||
        screen === 'registrar-oferta' ||
        screen === 'adicionar-louvor' ||
        screen === 'menu'
      ) {
        setActiveSheet(screen)
        return
      }
      const map: Record<string, ScreenType> = {
        home: 'dashboard',
        dashboard: 'dashboard',
        cultos: 'cultos',
        'culto-detalhe': 'culto-detalhe',
        membros: 'membros',
        'membro-detalhe': 'membro-detalhe',
        financeiro: 'financeiro',
        relatorios: 'financeiro',
        conferencia: 'conferencia',
      }
      syncScreen(map[screen] ?? 'dashboard')
    },
    [handleLogout, syncScreen],
  )

  const activeTab =
    currentScreen === 'dashboard'
      ? 'home'
      : currentScreen === 'cultos' || currentScreen === 'culto-detalhe'
        ? 'cultos'
        : currentScreen === 'membros' || currentScreen === 'membro-detalhe'
          ? 'membros'
          : currentScreen === 'financeiro'
            ? 'financeiro'
            : currentScreen === 'conferencia'
              ? 'conferencia'
              : 'home'

  const mobileTab = activeTab === 'conferencia' ? 'financeiro' : activeTab

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    switch (currentScreen) {
      case 'dashboard':
        return [{ label: 'Painel operacional' }]
      case 'cultos':
        return [{ label: 'Início', target: 'dashboard' }, { label: 'Cultos' }]
      case 'culto-detalhe':
        return [
          { label: 'Início', target: 'dashboard' },
          { label: 'Cultos', target: 'cultos' },
          { label: 'Ficha do culto' },
        ]
      case 'membros':
        return [{ label: 'Início', target: 'dashboard' }, { label: 'Membros' }]
      case 'membro-detalhe':
        return [
          { label: 'Início', target: 'dashboard' },
          { label: 'Membros', target: 'membros' },
          { label: 'Perfil pastoral' },
        ]
      case 'financeiro':
        return [{ label: 'Início', target: 'dashboard' }, { label: 'Tesouraria' }]
      case 'conferencia':
        return [
          { label: 'Início', target: 'dashboard' },
          { label: 'Tesouraria', target: 'financeiro' },
          { label: 'Conferência 4 olhos' },
        ]
      default:
        return [{ label: 'Painel operacional' }]
    }
  }, [currentScreen])

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen onNavigate={handleNavigate} privacyMode={privacyMode} />
      case 'cultos':
        return <CultosScreen onNavigate={handleNavigate} />
      case 'culto-detalhe':
        return (
          <CultoDetalheScreen
            onBack={() => syncScreen('cultos')}
            onNavigate={handleNavigate}
          />
        )
      case 'membros':
        return <MembrosScreen onNavigate={handleNavigate} />
      case 'membro-detalhe':
        return <MembroDetalheScreen onBack={() => syncScreen('membros')} />
      case 'financeiro':
        return (
          <FinanceiroScreen
            onNavigate={handleNavigate}
            privacyMode={privacyMode}
            onTogglePrivacy={() => setPrivacyMode((v) => !v)}
          />
        )
      case 'conferencia':
        return <ConferenciaScreen onBack={() => syncScreen('financeiro')} />
      default:
        return <DashboardScreen onNavigate={handleNavigate} privacyMode={privacyMode} />
    }
  }

  if (isCheckingSession) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-6">
        <div role="status" className="flex items-center gap-3 text-muted-foreground">
          <Loader2
            aria-hidden="true"
            className="w-5 h-5 motion-safe:animate-spin text-primary"
          />
          <span className="text-sm font-medium">Verificando sessão…</span>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <main id="main-content" className="min-h-screen bg-background flex flex-col">
        <LoginScreen onLogin={() => setIsAuthenticated(true)} />
      </main>
    )
  }

  const showMobileBottomNav =
    currentScreen !== 'membro-detalhe' && currentScreen !== 'conferencia'

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {SCREEN_TITLES[currentScreen]}
      </div>

      <ResponsiveShell
        activeTab={activeTab}
        onTabChange={handleNavigate}
        previewMode="responsive"
        onLogout={handleLogout}
        breadcrumbs={breadcrumbs}
        privacyMode={privacyMode}
        onTogglePrivacy={() => setPrivacyMode((v) => !v)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        bottomSlot={
          showMobileBottomNav ? (
            <div className="md:hidden">
              <BottomNavigation activeTab={mobileTab} onTabChange={handleNavigate} />
            </div>
          ) : undefined
        }
      >
        <main id="main-content" tabIndex={-1} className="flex-1 w-full flex flex-col focus:outline-none">
          {renderScreen()}
        </main>
      </ResponsiveShell>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onNavigate={handleNavigate}
        privacyMode={privacyMode}
        onTogglePrivacy={() => setPrivacyMode((v) => !v)}
        isDark={isDark}
        onToggleDark={toggleDark}
        highContrast={highContrast}
        onToggleHighContrast={toggleHighContrast}
        largeFont={largeFont}
        onToggleLargeFont={toggleLargeFont}
      />

      <ActionSheets
        activeSheet={activeSheet}
        onClose={() => setActiveSheet(null)}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        privacyMode={privacyMode}
        onTogglePrivacy={() => setPrivacyMode((v) => !v)}
        isDark={isDark}
        onToggleDark={toggleDark}
        highContrast={highContrast}
        onToggleHighContrast={toggleHighContrast}
        largeFont={largeFont}
        onToggleLargeFont={toggleLargeFont}
      />
    </>
  )
}
