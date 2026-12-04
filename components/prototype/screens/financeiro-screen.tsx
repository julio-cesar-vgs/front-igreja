'use client'

import React, { useEffect, useState } from 'react'
import { TrendingUp, DollarSign, Gift, Eye, EyeOff } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/components/ui/button'

const monthlyComparison = [
  { mes: 'Fev', dizimos: 10200, ofertas: 2650 },
  { mes: 'Mar', dizimos: 11100, ofertas: 2900 },
  { mes: 'Abr', dizimos: 11060, ofertas: 3040 },
  { mes: 'Mai', dizimos: 12450.5, ofertas: 3200 },
]

export function FinanceiroScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const [showValues, setShowValues] = useState(true)
  const [canRenderChart, setCanRenderChart] = useState(false)

  useEffect(() => {
    if (typeof ResizeObserver !== 'undefined') {
      setCanRenderChart(true)
    }
  }, [])

  const financeiro = {
    dizimosTotal: 12450.50,
    ofertasTotal: 3200.00,
    conferenciaPendente: false,
    ultimaConferencia: '11/05/2026',
  }

  const recentTransactions = [
    {
      id: 1,
      tipo: 'DIZIMO',
      membro: 'João Silva',
      valor: 250.00,
      data: '11/05/2026',
      formaPagamento: 'PIX'
    },
    {
      id: 2,
      tipo: 'OFERTA',
      descricao: 'Oferta - Ação Social',
      valor: 150.00,
      data: '10/05/2026',
      formaPagamento: 'DINHEIRO'
    },
    {
      id: 3,
      tipo: 'DIZIMO',
      membro: 'Maria Santos',
      valor: 300.00,
      data: '09/05/2026',
      formaPagamento: 'TRANSFERENCIA'
    },
    {
      id: 4,
      tipo: 'OFERTA',
      descricao: 'Oferta - Missões',
      valor: 500.00,
      data: '08/05/2026',
      formaPagamento: 'CARTAO_DEBITO'
    },
  ]

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background text-foreground">
      {/* Header Editorial Limpo */}
      <header className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b border-border/80 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Financeiro</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Última conferência: {financeiro.ultimaConferencia}
            </p>
          </div>
          <button
            type="button"
            aria-label={showValues ? 'Ocultar valores financeiros' : 'Mostrar valores financeiros'}
            aria-pressed={!showValues}
            onClick={() => setShowValues(!showValues)}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-foreground transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showValues ? (
              <Eye aria-hidden="true" className="w-5 h-5" />
            ) : (
              <EyeOff aria-hidden="true" className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Summary Cards - Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Dízimos Card */}
            <div className="bg-card border border-border/80 border-l-4 border-l-emerald-600 rounded-xl p-5 shadow-xs transition-all duration-150 hover:border-border hover:shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                    Dízimos
                  </p>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground font-mono tabular-nums mt-1.5">
                    {showValues ? formatCurrency(financeiro.dizimosTotal) : '••••••••'}
                  </p>
                </div>
                <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-lg p-2.5">
                  <DollarSign aria-hidden="true" className="w-5 h-5" />
                </div>
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                <TrendingUp aria-hidden="true" className="w-3.5 h-3.5" />
                <span>+12.5% este mês</span>
              </div>
            </div>

            {/* Ofertas Card */}
            <div className="bg-card border border-border/80 border-l-4 border-l-amber-600 rounded-xl p-5 shadow-xs transition-all duration-150 hover:border-border hover:shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                    Ofertas
                  </p>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground font-mono tabular-nums mt-1.5">
                    {showValues ? formatCurrency(financeiro.ofertasTotal) : '••••••••'}
                  </p>
                </div>
                <div className="bg-amber-500/10 text-amber-700 dark:text-amber-300 rounded-lg p-2.5">
                  <Gift aria-hidden="true" className="w-5 h-5" />
                </div>
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                <TrendingUp aria-hidden="true" className="w-3.5 h-3.5" />
                <span>+5.2% este mês</span>
              </div>
            </div>

            {/* Total Card */}
            <div className="bg-card border border-border/80 border-l-4 border-l-primary rounded-xl p-5 shadow-xs">
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-1.5">
                Total Recebido
              </p>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-primary font-mono tabular-nums mb-3">
                {showValues ? formatCurrency(financeiro.dizimosTotal + financeiro.ofertasTotal) : '••••••••'}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2">
                  <p className="text-muted-foreground">Dízimos</p>
                  <p className="font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {showValues ? formatCurrency(financeiro.dizimosTotal) : '••••'}
                  </p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2">
                  <p className="text-muted-foreground">Ofertas</p>
                  <p className="font-semibold font-mono tabular-nums text-amber-700 dark:text-amber-300">
                    {showValues ? formatCurrency(financeiro.ofertasTotal) : '••••'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Gráfico Comparativo Mensal (Dízimos vs Ofertas) */}
          <section
            aria-label="Evolução mensal de dízimos e ofertas"
            className="bg-card border border-border/80 rounded-xl p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Dízimos vs Ofertas
                </h2>
                <p className="text-xs text-muted-foreground">
                  Comparativo dos últimos 4 meses
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
                  Dízimos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-600" aria-hidden="true" />
                  Ofertas
                </span>
              </div>
            </div>

            {canRenderChart ? (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyComparison} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="mes"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      tickFormatter={(v) => (showValues ? `R$${Math.round(Number(v) / 1000)}k` : '••')}
                    />
                    <Tooltip
                      formatter={(value: number) =>
                        showValues ? formatCurrency(value) : '••••••••'
                      }
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        borderColor: 'var(--border)',
                        borderRadius: '0.75rem',
                        fontSize: '0.75rem',
                      }}
                    />
                    <Bar dataKey="dizimos" name="Dízimos" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ofertas" name="Ofertas" fill="#d97706" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-24 flex items-center justify-between gap-4 rounded-lg bg-muted/40 px-4 text-xs text-muted-foreground">
                <span>Resumo mensal disponível</span>
                <span className="font-mono tabular-nums">Fev – Mai 2026</span>
              </div>
            )}
          </section>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              onClick={() => onNavigate?.('registrar-dizimo')}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg py-2.5 h-auto font-semibold transition-all duration-150 active:scale-[0.98]"
            >
              Adicionar Dizimo
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onNavigate?.('registrar-oferta')}
              className="border-border/80 text-foreground hover:bg-muted/50 rounded-lg py-2.5 h-auto font-semibold transition-all duration-150 active:scale-[0.98]"
            >
              Adicionar Oferta
            </Button>
          </div>

          {/* Transações Recentes */}
          <div>
            <h2 className="text-base font-semibold text-foreground mb-3">Transações Recentes</h2>
            <div className="space-y-2.5">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="bg-card border border-border/80 rounded-xl p-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        tx.tipo === 'DIZIMO'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {tx.tipo === 'DIZIMO' ? (
                        <DollarSign aria-hidden="true" className="w-5 h-5" />
                      ) : (
                        <Gift aria-hidden="true" className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground font-medium text-sm truncate">
                        {tx.tipo === 'DIZIMO' ? tx.membro : tx.descricao}
                      </p>
                      <p className="text-muted-foreground text-xs truncate">
                        {tx.data} • {tx.formaPagamento.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                  <p className="text-foreground font-semibold font-mono tabular-nums text-sm shrink-0">
                    {showValues ? formatCurrency(tx.valor) : '••••••'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="sticky bottom-0 z-10 bg-background/95 backdrop-blur border-t border-border/80 p-4">
        <div className="max-w-5xl mx-auto">
          <Button
            type="button"
            onClick={() => onNavigate?.('conferencia')}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg py-3 h-auto text-base font-semibold transition-all duration-150 active:scale-[0.98]"
          >
            Conferir Financeiro
          </Button>
        </div>
      </div>
    </div>
  )
}
