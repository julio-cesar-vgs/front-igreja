'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Loader2 } from 'lucide-react'
import { ResponsiveShell } from '@/components/prototype/responsive-shell'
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

/**
 * Aplicação Web Oficial da Igreja Ipiranga (Next.js):
 * - Rota raiz `/` (porta 3000) abre como aplicação Web de produção (Desktop / Tablet / Mobile).
 * - Valida sessão via BFF `/api/proxy/auth/me` (com tentativa de refresh em `/api/auth/refresh`).
 * - Logout revoga a sessão via `POST /api/auth/logout`.
 * - Suporte completo a Acessibilidade WCAG 2.2 AA (Alto Contraste e Fonte A+) e modo offline.
 */
export default function WebAppPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')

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
      setCurrentScreen('dashboard')
    }
  }, [])

  const handleNavigate = (screen: string) => {
    if (screen === 'login') {
      void handleLogout()
      return
    }
    const map: Record<string, ScreenType> = {
      home: 'dashboard',
      dashboard: 'dashboard',
      cultos: 'cultos',
      'novo-culto': 'cultos',
      'culto-detalhe': 'culto-detalhe',
      membros: 'membros',
      'novo-membro': 'membros',
      'membro-detalhe': 'membro-detalhe',
      financeiro: 'financeiro',
      'registrar-dizimo': 'financeiro',
      'registrar-oferta': 'financeiro',
      relatorios: 'financeiro',
      conferencia: 'conferencia',
      menu: 'dashboard',
    }
    setCurrentScreen(map[screen] ?? 'dashboard')
  }

  const activeTab =
    currentScreen === 'dashboard'
      ? 'home'
      : currentScreen === 'cultos' || currentScreen === 'culto-detalhe'
      ? 'cultos'
      : currentScreen === 'membros' || currentScreen === 'membro-detalhe'
      ? 'membros'
      : currentScreen === 'financeiro' || currentScreen === 'conferencia'
      ? 'financeiro'
      : 'home'

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen onNavigate={handleNavigate} />
      case 'cultos':
        return <CultosScreen onNavigate={handleNavigate} />
      case 'culto-detalhe':
        return (
          <CultoDetalheScreen
            onBack={() => setCurrentScreen('cultos')}
            onNavigate={handleNavigate}
          />
        )
      case 'membros':
        return <MembrosScreen onNavigate={handleNavigate} />
      case 'membro-detalhe':
        return <MembroDetalheScreen onBack={() => setCurrentScreen('membros')} />
      case 'financeiro':
        return <FinanceiroScreen onNavigate={handleNavigate} />
      case 'conferencia':
        return <ConferenciaScreen onBack={() => setCurrentScreen('financeiro')} />
      default:
        return <DashboardScreen onNavigate={handleNavigate} />
    }
  }

  if (isCheckingSession) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-4">
        <div role="status" className="flex items-center gap-3 text-muted-foreground">
          <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin text-primary" />
          <span className="text-sm font-medium">Verificando sessão...</span>
        </div>
      </main>
    )
  }

  // Se não estiver autenticado, exibe a tela de login com layout limpo e responsivo
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-xl overflow-hidden p-6 sm:p-8">
          <LoginScreen onLogin={() => setIsAuthenticated(true)} />
        </div>
      </main>
    )
  }

  return (
    <ResponsiveShell
      activeTab={activeTab}
      onTabChange={handleNavigate}
      previewMode="responsive"
      onLogout={handleLogout}
    >
      <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden min-h-[640px] flex flex-col">
          <div className="flex-1 min-h-0 flex flex-col">{renderScreen()}</div>
          {currentScreen !== 'membro-detalhe' && (
            <div className="md:hidden">
              <BottomNavigation activeTab={activeTab} onTabChange={handleNavigate} />
            </div>
          )}
        </div>
      </main>
    </ResponsiveShell>
  )
}
