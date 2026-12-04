'use client'

import React, { useState } from 'react'
import { PhoneFrame } from '@/components/prototype/phone-frame'
import { ResponsiveShell } from '@/components/prototype/responsive-shell'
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

const SCREEN_BUTTONS: { id: ScreenType; label: string }[] = [
  { id: 'login', label: 'Login' },
  { id: 'dashboard', label: 'Painel' },
  { id: 'cultos', label: 'Cultos' },
  { id: 'culto-detalhe', label: 'Ficha do Culto' },
  { id: 'membros', label: 'Membros' },
  { id: 'membro-detalhe', label: 'Perfil do Membro' },
  { id: 'financeiro', label: 'Tesouraria' },
  { id: 'conferencia', label: 'Conferência 4 Olhos' },
]

export default function PrototypePage() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')
  const [previewMode, setPreviewMode] = useState<'responsive' | 'mobile-frame'>('responsive')
  const [activeSheet, setActiveSheet] = useState<QuickSheetKind>(null)

  if (process.env.NODE_ENV === 'production') {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-card border border-border rounded-xl p-6 text-center space-y-4">
          <h1 className="text-xl font-bold">Ambiente de Protótipo Restrito</h1>
          <p className="text-sm text-muted-foreground">
            Esta rota de inspeção está disponível apenas em ambiente de desenvolvimento.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Ir para a Aplicação Principal
          </a>
        </div>
      </main>
    )
  }

  const handleNavigate = (screen: string) => {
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
      login: 'login',
      cultos: 'cultos',
      'culto-detalhe': 'culto-detalhe',
      membros: 'membros',
      'membro-detalhe': 'membro-detalhe',
      financeiro: 'financeiro',
      relatorios: 'financeiro',
      conferencia: 'conferencia',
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
      case 'login':
        return <LoginScreen onLogin={() => setCurrentScreen('dashboard')} />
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

  return (
    <>
      <ResponsiveShell
        activeTab={activeTab}
        onTabChange={handleNavigate}
        previewMode={previewMode}
        onTogglePreviewMode={setPreviewMode}
      >
        <main id="main-content" className="min-h-full bg-background p-4 sm:p-6 space-y-6">
          <div className="max-w-6xl mx-auto rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-lg font-semibold text-foreground">
                  Bancada de inspeção de telas · Igreja Ipiranga
                </h1>
                <p className="text-xs text-muted-foreground">
                  Alterne entre as visões reais para validar estados e responsividade em 375px e desktop.
                </p>
              </div>
              <span className="text-xs font-medium text-primary px-2.5 py-1 rounded-full bg-primary/10">
                Visão ativa: {currentScreen}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {SCREEN_BUTTONS.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={currentScreen === btn.id}
                  onClick={() => setCurrentScreen(btn.id)}
                  className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors duration-150 border disabled:opacity-55 disabled:pointer-events-none ${
                    currentScreen === btn.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-border hover:bg-accent'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className={previewMode === 'responsive' ? 'max-w-6xl mx-auto w-full' : 'max-w-md mx-auto w-full'}>
            {previewMode === 'mobile-frame' ? (
              <PhoneFrame>
                <div className="flex flex-col min-h-full">
                  <div className="flex-1">{renderScreen()}</div>
                  {currentScreen !== 'login' &&
                    currentScreen !== 'membro-detalhe' &&
                    currentScreen !== 'conferencia' && (
                      <BottomNavigation activeTab={activeTab} onTabChange={handleNavigate} />
                    )}
                </div>
              </PhoneFrame>
            ) : (
              <div className="border border-border rounded-xl bg-background overflow-clip">
                {renderScreen()}
              </div>
            )}
          </div>
        </main>
      </ResponsiveShell>

      <ActionSheets
        activeSheet={activeSheet}
        onClose={() => setActiveSheet(null)}
        onNavigate={handleNavigate}
      />
    </>
  )
}
