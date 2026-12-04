'use client'

import React, { useEffect, useState } from 'react'
import {
  Church,
  Command as CommandIcon,
  Contrast,
  Eye,
  EyeOff,
  Home,
  LogOut,
  Monitor,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
  Type,
  Users,
  Wallet,
  WifiOff,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'

export interface BreadcrumbItem {
  label: string
  target?: string
}

interface ResponsiveShellProps {
  activeTab: string
  onTabChange: (tab: string) => void
  previewMode?: 'responsive' | 'mobile-frame'
  onTogglePreviewMode?: (mode: 'responsive' | 'mobile-frame') => void
  onLogout?: () => void
  breadcrumbs?: BreadcrumbItem[]
  privacyMode?: boolean
  onTogglePrivacy?: () => void
  onOpenCommandPalette?: () => void
  bottomSlot?: React.ReactNode
  children: React.ReactNode
}

const NAV_ITEMS = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'cultos', label: 'Cultos', icon: Church },
  { id: 'membros', label: 'Membros', icon: Users },
  { id: 'financeiro', label: 'Tesouraria', icon: Wallet },
  { id: 'conferencia', label: 'Conferência', icon: ShieldCheck },
]

const PREFS_STORAGE_KEY = 'igreja_ui_prefs_v1'

export function ResponsiveShell({
  activeTab,
  onTabChange,
  previewMode = 'responsive',
  onTogglePreviewMode,
  onLogout,
  breadcrumbs,
  privacyMode = false,
  onTogglePrivacy,
  onOpenCommandPalette,
  bottomSlot,
  children,
}: ResponsiveShellProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [isOffline, setIsOffline] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [largeFont, setLargeFont] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { highContrast?: boolean; largeFont?: boolean }
        if (typeof parsed.highContrast === 'boolean') setHighContrast(parsed.highContrast)
        if (typeof parsed.largeFont === 'boolean') setLargeFont(parsed.largeFont)
      }
    } catch {
      // Ignora ambientes restritos sem localStorage
    }
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('high-contrast', highContrast)
    return () => {
      document.documentElement.classList.remove('high-contrast')
    }
  }, [highContrast])

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.style.fontSize = largeFont ? '115%' : ''
    return () => {
      document.documentElement.style.fontSize = ''
    }
  }, [largeFont])

  useEffect(() => {
    if (!mounted) return
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ highContrast, largeFont }),
      )
    } catch {
      // Ignora falhas de escrita de preferência visual
    }
  }, [highContrast, largeFont, mounted])

  useEffect(() => {
    const syncStatus = () =>
      setIsOffline(typeof navigator !== 'undefined' ? !navigator.onLine : false)
    syncStatus()
    window.addEventListener('online', syncStatus)
    window.addEventListener('offline', syncStatus)
    return () => {
      window.removeEventListener('online', syncStatus)
      window.removeEventListener('offline', syncStatus)
    }
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  const handleToggleDark = () => {
    if (highContrast) setHighContrast(false)
    setTheme(isDark ? 'light' : 'dark')
  }

  const handleToggleHighContrast = () => {
    setHighContrast((prev) => {
      const next = !prev
      if (next && isDark) setTheme('light')
      return next
    })
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col md:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Pular para o conteúdo principal
      </a>

      {previewMode === 'responsive' && (
        <aside
          aria-label="Menu lateral desktop"
          className="hidden md:flex md:w-64 md:flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border px-3.5 py-5 gap-5 shrink-0 md:sticky md:top-0 md:h-screen"
        >
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center font-display font-bold text-sm tracking-tight shrink-0">
              II
            </div>
            <div className="min-w-0">
              <p className="font-display font-semibold text-sm leading-tight truncate">
                Igreja Ipiranga
              </p>
              <p className="text-xs text-sidebar-foreground/70 truncate">
                Sede Matriz · Gestão
              </p>
            </div>
          </div>

          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Abrir busca rápida e paleta de comandos"
              className="flex items-center justify-between gap-2 w-full min-h-10 px-3 py-2 rounded-lg border border-sidebar-border bg-sidebar-accent/55 text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <CommandIcon aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span>Ir ou lançar…</span>
              </span>
              <kbd className="rounded border border-sidebar-border px-1.5 py-0.5 font-mono text-[11px] text-sidebar-foreground/75">
                Ctrl K
              </kbd>
            </button>
          )}

          <nav aria-label="Navegação desktop" className="flex flex-col gap-1 flex-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onTabChange(item.id)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm min-h-[46px] transition-colors duration-150 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring',
                    active
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground font-semibold'
                      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground font-medium',
                  )}
                >
                  <Icon aria-hidden="true" className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="pt-3 pb-10 border-t border-sidebar-border space-y-2">
            <div className="px-2 py-1.5 rounded-lg bg-sidebar-accent/40">
              <p className="text-xs font-medium text-sidebar-foreground">Governança 4 olhos</p>
              <p className="text-[11px] text-sidebar-foreground/70">
                Auditoria ativa na tesouraria
              </p>
            </div>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring"
              >
                <LogOut aria-hidden="true" className="w-4 h-4 shrink-0" />
                <span>Encerrar sessão</span>
              </button>
            )}
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {isOffline && (
          <div
            role="status"
            aria-live="polite"
            className="bg-warning-soft text-warning-ink border-b border-warning-border px-4 py-2.5 text-sm font-medium flex items-center justify-center gap-2"
          >
            <WifiOff aria-hidden="true" className="w-4 h-4 shrink-0" />
            <span>
              Sem conexão com a internet: alterações pendentes serão sincronizadas ao reconectar.
            </span>
          </div>
        )}

        <header
          data-no-print="true"
          className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5 border-b border-border bg-card/95 backdrop-blur"
        >
          <div className="flex items-center gap-2 min-w-0 mr-auto">
            {breadcrumbs && breadcrumbs.length > 0 ? (
              <nav aria-label="Localização atual" className="flex items-center gap-1.5 text-sm min-w-0">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1
                  return (
                    <React.Fragment key={`${crumb.label}-${idx}`}>
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-muted-foreground/60 select-none">
                          /
                        </span>
                      )}
                      {crumb.target && !isLast ? (
                        <button
                          type="button"
                          onClick={() => onTabChange(crumb.target!)}
                          className="text-muted-foreground hover:text-foreground transition-colors duration-150 rounded px-1 py-0.5 truncate"
                        >
                          {crumb.label}
                        </button>
                      ) : (
                        <span
                          aria-current={isLast ? 'page' : undefined}
                          className="font-medium text-foreground truncate"
                        >
                          {crumb.label}
                        </span>
                      )}
                    </React.Fragment>
                  )
                })}
              </nav>
            ) : (
              <span className="text-xs font-medium text-muted-foreground">
                Igreja Ipiranga · Leitura e acessibilidade
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onTogglePrivacy && (
              <button
                type="button"
                aria-pressed={privacyMode}
                aria-label={
                  privacyMode
                    ? 'Desativar Modo Púlpito e mostrar valores'
                    : 'Ativar Modo Púlpito e ocultar valores'
                }
                onClick={onTogglePrivacy}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[40px] border transition-colors duration-150',
                  privacyMode
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-foreground border-border hover:bg-accent',
                )}
              >
                {privacyMode ? (
                  <EyeOff aria-hidden="true" className="w-4 h-4" />
                ) : (
                  <Eye aria-hidden="true" className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">Modo Púlpito</span>
              </button>
            )}

            <button
              type="button"
              aria-pressed={isDark}
              aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro santuário'}
              onClick={handleToggleDark}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[40px] border transition-colors duration-150',
                isDark
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-foreground border-border hover:bg-accent',
              )}
            >
              {isDark ? (
                <Sun aria-hidden="true" className="w-4 h-4" />
              ) : (
                <Moon aria-hidden="true" className="w-4 h-4" />
              )}
              <span className="hidden lg:inline">{isDark ? 'Claro' : 'Noturno'}</span>
            </button>

            <button
              type="button"
              aria-pressed={highContrast}
              onClick={handleToggleHighContrast}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[40px] border transition-colors duration-150',
                highContrast
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-foreground border-border hover:bg-accent',
              )}
            >
              <Contrast aria-hidden="true" className="w-4 h-4" />
              <span>Alto Contraste</span>
            </button>

            <button
              type="button"
              aria-pressed={largeFont}
              onClick={() => setLargeFont((v) => !v)}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[40px] border transition-colors duration-150',
                largeFont
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-foreground border-border hover:bg-accent',
              )}
            >
              <Type aria-hidden="true" className="w-4 h-4" />
              <span>Fonte A+</span>
            </button>

            {onTogglePreviewMode && (
              <>
                <button
                  type="button"
                  aria-pressed={previewMode === 'responsive'}
                  onClick={() => onTogglePreviewMode('responsive')}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[40px] border transition-colors duration-150',
                    previewMode === 'responsive'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-border hover:bg-accent',
                  )}
                >
                  <Monitor aria-hidden="true" className="w-4 h-4" />
                  <span>Responsivo (Web/Tablet)</span>
                </button>
                <button
                  type="button"
                  aria-pressed={previewMode === 'mobile-frame'}
                  onClick={() => onTogglePreviewMode('mobile-frame')}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[40px] border transition-colors duration-150',
                    previewMode === 'mobile-frame'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-border hover:bg-accent',
                  )}
                >
                  <Smartphone aria-hidden="true" className="w-4 h-4" />
                  <span>Mobile (375px)</span>
                </button>
              </>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[40px] border border-border bg-background text-foreground hover:bg-accent transition-colors duration-150"
              >
                <LogOut aria-hidden="true" className="w-4 h-4" />
                <span>Sair</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 min-h-0 flex flex-col">{children}</div>

        {bottomSlot}
      </div>
    </div>
  )
}
