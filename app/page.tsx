'use client'

import React, { useState } from 'react'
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
 * - Sem moldura de celular (PhoneFrame) e sem cabeçalhos de protótipo de teste.
 * - Integra autenticação, dashboard de gestão congregacional, cultos, membros e financeiro.
 * - Suporte completo a Acessibilidade WCAG 2.2 AA (Alto Contraste e Fonte A+) e modo offline.
 */
export default function WebAppPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')

  const handleNavigate = (screen: string) => {
    const map: Record<string, ScreenType> = {
      home: 'dashboard',
      dashboard: 'dashboard',
      login: 'login',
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
    <ResponsiveShell activeTab={activeTab} onTabChange={handleNavigate} previewMode="responsive">
      <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden min-h-[640px] flex flex-col">
          <div className="flex-1">{renderScreen()}</div>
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
