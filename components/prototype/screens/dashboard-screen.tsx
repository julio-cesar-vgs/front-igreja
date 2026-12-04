"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Users,
  Wallet,
  Church,
  TrendingUp,
  ChevronRight,
  Calendar,
  Bell,
  ArrowUpRight,
} from "lucide-react"

interface DashboardScreenProps {
  onNavigate: (screen: string) => void
}

export function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  return (
    <div className="min-h-full bg-background pb-24">
      {/* Cabeçalho Editorial Limpo */}
      <header className="bg-card border-b border-border/80 px-4 sm:px-6 py-5">
        <div className="max-w-6xl mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Bem-vindo,</p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Pastor Joao
            </h1>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            {/* Igreja Selecionada */}
            <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background px-3.5 py-2 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Church aria-hidden="true" className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  Igreja Ipiranga - Matriz
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  Sede Principal
                </p>
              </div>
              <ChevronRight
                aria-hidden="true"
                className="w-4 h-4 text-muted-foreground shrink-0"
              />
            </div>

            <button
              type="button"
              aria-label="Notificações"
              className="relative min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl border border-border/80 bg-background hover:bg-muted/60 transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
            >
              <Bell aria-hidden="true" className="w-5 h-5 text-foreground" />
              <span className="sr-only">Notificações pendentes</span>
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full ring-2 ring-background"
              />
            </button>
          </div>
        </div>
      </header>

      {/* Grade Bento Responsiva */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section aria-label="Indicadores principais" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card Membros */}
          <Card
            role="button"
            tabIndex={0}
            aria-label="Abrir lista de Membros Ativos"
            className="rounded-xl border border-border/80 bg-card shadow-xs transition-all duration-150 ease-out hover:border-primary/40 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => onNavigate("membros")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onNavigate("membros")
              }
            }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Membros Ativos
                </span>
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users aria-hidden="true" className="w-4 h-4 text-primary" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="text-3xl font-semibold tracking-tight text-foreground font-mono tabular-nums">
                  156
                </p>
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-primary">
                  Ver lista
                  <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Card Financeiro */}
          <Card
            role="button"
            tabIndex={0}
            aria-label="Abrir módulo Financeiro"
            className="rounded-xl border border-border/80 bg-card shadow-xs transition-all duration-150 ease-out hover:border-primary/40 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => onNavigate("financeiro")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onNavigate("financeiro")
              }
            }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Este Mes
                </span>
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <Wallet aria-hidden="true" className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="text-3xl font-semibold tracking-tight text-foreground font-mono tabular-nums">
                  R$ 12.450
                </p>
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Detalhes
                  <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Card Crescimento (Bento wide tile on sm/lg) */}
          <Card className="sm:col-span-2 rounded-xl border border-border/80 bg-card shadow-xs">
            <CardContent className="p-5 h-full flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <TrendingUp
                    aria-hidden="true"
                    className="w-5 h-5 text-emerald-700 dark:text-emerald-400"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Crescimento</p>
                  <p className="text-xs text-muted-foreground">vs. mes anterior</p>
                </div>
              </div>
              <Badge
                variant="secondary"
                className="bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 font-mono tabular-nums font-semibold px-2.5 py-1"
              >
                +12%
              </Badge>
            </CardContent>
          </Card>
        </section>

        {/* Seção Inferior em Bento: Próximo Culto + Ações Rápidas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Proximo Culto */}
          <section className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Proximo Culto</h2>
              <button
                type="button"
                onClick={() => onNavigate("cultos")}
                className="text-primary hover:text-primary/80 font-medium text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1.5 py-0.5"
              >
                Ver todos
              </button>
            </div>

            <Card className="rounded-xl border border-border/80 border-l-4 border-l-primary bg-card shadow-xs">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground text-base mb-1">
                      Culto de Domingo
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Tema: A Fe que Move Montanhas
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar aria-hidden="true" className="w-4 h-4 shrink-0" />
                      <span>Domingo, 20/04 as 19h</span>
                    </div>
                  </div>
                  <Badge className="bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 font-medium shrink-0">
                    Em 2 dias
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Acoes Rapidas */}
          <section className="lg:col-span-5 space-y-3">
            <h2 className="text-base font-semibold text-foreground">Acoes Rapidas</h2>

            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 px-3 flex flex-col items-center gap-2 rounded-xl border-border/80 bg-card hover:border-primary/40 hover:bg-muted/40 transition-all duration-150 ease-out active:scale-[0.98]"
                onClick={() => onNavigate("novo-culto")}
              >
                <Church aria-hidden="true" className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-foreground">Novo Culto</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 px-3 flex flex-col items-center gap-2 rounded-xl border-border/80 bg-card hover:border-primary/40 hover:bg-muted/40 transition-all duration-150 ease-out active:scale-[0.98]"
                onClick={() => onNavigate("novo-membro")}
              >
                <Users aria-hidden="true" className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-foreground">Novo Membro</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 px-3 flex flex-col items-center gap-2 rounded-xl border-border/80 bg-card hover:border-primary/40 hover:bg-muted/40 transition-all duration-150 ease-out active:scale-[0.98]"
                onClick={() => onNavigate("registrar-dizimo")}
              >
                <Wallet aria-hidden="true" className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-foreground">Registrar Dizimo</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 px-3 flex flex-col items-center gap-2 rounded-xl border-border/80 bg-card hover:border-primary/40 hover:bg-muted/40 transition-all duration-150 ease-out active:scale-[0.98]"
                onClick={() => onNavigate("relatorios")}
              >
                <TrendingUp aria-hidden="true" className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-foreground">Relatorios</span>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
