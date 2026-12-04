'use client'

import React, { useEffect, useState } from 'react'
import { DollarSign, Eye, EyeOff, Gift, ShieldCheck, TrendingUp } from 'lucide-react'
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

interface FinanceiroScreenProps {
  onNavigate?: (screen: string) => void
  privacyMode?: boolean
  onTogglePrivacy?: () => void
}

export function FinanceiroScreen({
  onNavigate,
  privacyMode,
  onTogglePrivacy,
}: FinanceiroScreenProps) {
  const [localShowValues, setLocalShowValues] = useState(true)
  const [canRenderChart, setCanRenderChart] = useState(false)
  const [filterTipo, setFilterTipo] = useState<'TODOS' | 'DIZIMO' | 'OFERTA'>('TODOS')

  const showValues = privacyMode !== undefined ? !privacyMode : localShowValues

  const handleToggleValues = () => {
    if (onTogglePrivacy) {
      onTogglePrivacy()
    } else {
      setLocalShowValues((prev) => !prev)
    }
  }

  useEffect(() => {
    if (typeof ResizeObserver !== 'undefined') {
      setCanRenderChart(true)
    }
  }, [])

  const financeiro = {
    dizimosTotal: 12450.5,
    ofertasTotal: 3200.0,
    conferenciaPendente: false,
    ultimaConferencia: '11/05/2026',
  }

  const recentTransactions = [
    {
      id: 1,
      tipo: 'DIZIMO' as const,
      membro: 'João Silva',
      valor: 250.0,
      data: '11/05/2026',
      formaPagamento: 'PIX',
    },
    {
      id: 2,
      tipo: 'OFERTA' as const,
      descricao: 'Oferta - Ação Social',
      valor: 150.0,
      data: '10/05/2026',
      formaPagamento: 'DINHEIRO',
    },
    {
      id: 3,
      tipo: 'DIZIMO' as const,
      membro: 'Maria Santos',
      valor: 300.0,
      data: '09/05/2026',
      formaPagamento: 'TRANSFERENCIA',
    },
    {
      id: 4,
      tipo: 'OFERTA' as const,
      descricao: 'Oferta - Missões',
      valor: 500.0,
      data: '08/05/2026',
      formaPagamento: 'CARTAO_DEBITO',
    },
  ]

  const filteredTransactions = recentTransactions.filter((tx) =>
    filterTipo === 'TODOS' ? true : tx.tipo === filterTipo,
  )

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background text-foreground">
      {/* Cabeçalho do Livro-Caixa (O botão de privacidade permanece como 1º botão da tela) */}
      <header className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Financeiro</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Última conferência: <span className="kpi-tabular">{financeiro.ultimaConferencia}</span>
            </p>
          </div>
          <button
            type="button"
            aria-label={showValues ? 'Ocultar valores financeiros' : 'Mostrar valores financeiros'}
            aria-pressed={!showValues}
            onClick={handleToggleValues}
            className="min-w-[48px] min-h-[48px] px-3 flex items-center justify-center gap-2 rounded-xl border border-border bg-background hover:bg-accent text-foreground transition-colors duration-150"
          >
            {showValues ? (
              <Eye aria-hidden="true" className="w-5 h-5" />
            ) : (
              <EyeOff aria-hidden="true" className="w-5 h-5" />
            )}
            <span className="hidden sm:inline text-xs font-medium">
              {showValues ? 'Ocultar valores' : 'Mostrar valores'}
            </span>
          </button>
        </div>
      </header>

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Livro-Resumo Mensal em Faixa Contínua (Surface Ladder com Hairlines) */}
          <section
            aria-label="Resumo financeiro do mês"
            className="rounded-xl border border-border bg-card overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border"
          >
            {/* Dízimos */}
            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Dízimos</p>
                  <p className="text-2xl xl:text-3xl font-semibold text-foreground kpi-tabular whitespace-nowrap mt-1">
                    {showValues ? formatCurrency(financeiro.dizimosTotal) : '••••••••'}
                  </p>
                </div>
                <div className="bg-success-soft text-success-ink border border-success-border rounded-lg p-2.5">
                  <DollarSign aria-hidden="true" className="w-5 h-5" />
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-success-soft border border-success-border px-2.5 py-0.5 text-xs font-medium text-success-ink">
                <TrendingUp aria-hidden="true" className="w-3.5 h-3.5" />
                <span>+12.5% este mês</span>
              </div>
            </div>

            {/* Ofertas */}
            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Ofertas</p>
                  <p className="text-2xl xl:text-3xl font-semibold text-foreground kpi-tabular whitespace-nowrap mt-1">
                    {showValues ? formatCurrency(financeiro.ofertasTotal) : '••••••••'}
                  </p>
                </div>
                <div className="bg-brand-gold-soft text-brand-gold-ink border border-brand-gold-border rounded-lg p-2.5">
                  <Gift aria-hidden="true" className="w-5 h-5" />
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold-soft border border-brand-gold-border px-2.5 py-0.5 text-xs font-medium text-brand-gold-ink">
                <TrendingUp aria-hidden="true" className="w-3.5 h-3.5" />
                <span>+5.2% este mês</span>
              </div>
            </div>

            {/* Total Recebido */}
            <div className="p-5 sm:p-6 space-y-3 bg-muted/25">
              <p className="text-muted-foreground text-sm font-medium">Total Recebido</p>
              <p className="text-2xl xl:text-3xl font-semibold text-primary kpi-tabular whitespace-nowrap">
                {showValues
                  ? formatCurrency(financeiro.dizimosTotal + financeiro.ofertasTotal)
                  : '••••••••'}
              </p>
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-border text-xs">
                <div>
                  <p className="text-muted-foreground">Dízimos</p>
                  <p className="font-semibold kpi-tabular text-success-ink mt-0.5">
                    {showValues ? formatCurrency(financeiro.dizimosTotal) : '••••'}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Ofertas</p>
                  <p className="font-semibold kpi-tabular text-brand-gold-ink mt-0.5">
                    {showValues ? formatCurrency(financeiro.ofertasTotal) : '••••'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Barra de Lançamentos e Governança */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                onClick={() => onNavigate?.('registrar-dizimo')}
              >
                Adicionar Dizimo
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onNavigate?.('registrar-oferta')}
              >
                Adicionar Oferta
              </Button>
            </div>

            <Button
              type="button"
              variant="secondary"
              onClick={() => onNavigate?.('conferencia')}
              className="gap-2 font-semibold"
            >
              <ShieldCheck aria-hidden="true" className="w-4 h-4 text-primary" />
              <span>Conferir Financeiro</span>
            </Button>
          </div>

          {/* Gráfico Comparativo Mensal + Tabela Semântica Oculta para Leitores de Tela */}
          <section
            aria-labelledby="heading-evolucao-mensal"
            className="bg-card border border-border rounded-xl p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 id="heading-evolucao-mensal" className="text-base font-semibold text-foreground">
                  Dízimos e ofertas nos últimos meses
                </h2>
                <p className="text-xs text-muted-foreground">
                  Comparativo consolidado de fevereiro a maio
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-success" aria-hidden="true" />
                  <span>Dízimos</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-brand-gold" aria-hidden="true" />
                  <span>Ofertas</span>
                </span>
              </div>
            </div>

            <table className="sr-only">
              <caption>Evolução mensal de dízimos e ofertas</caption>
              <thead>
                <tr>
                  <th scope="col">Mês</th>
                  <th scope="col">Dízimos</th>
                  <th scope="col">Ofertas</th>
                </tr>
              </thead>
              <tbody>
                {monthlyComparison.map((row) => (
                  <tr key={row.mes}>
                    <td>{row.mes}</td>
                    <td>{showValues ? formatCurrency(row.dizimos) : 'Oculto'}</td>
                    <td>{showValues ? formatCurrency(row.ofertas) : 'Oculto'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {canRenderChart ? (
              <div className="h-52 w-full" aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyComparison}
                    margin={{ top: 4, right: 8, left: -12, bottom: 0 }}
                  >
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
                      tickFormatter={(v) =>
                        showValues ? `R$${Math.round(Number(v) / 1000)}k` : '••'
                      }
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
                    <Bar dataKey="dizimos" name="Dízimos" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ofertas" name="Ofertas" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-20 flex items-center justify-between gap-4 rounded-lg bg-muted/40 px-4 text-xs text-muted-foreground">
                <span>Resumo mensal consolidado</span>
                <span className="kpi-tabular">02/2026 a 05/2026</span>
              </div>
            )}
          </section>

          {/* Livro de Transações Recentes (Data Table Responsiva em DOM Único) */}
          <section aria-labelledby="heading-transacoes" className="space-y-3 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="heading-transacoes" className="text-lg font-semibold text-foreground">
                Transações Recentes
              </h2>

              <div role="group" aria-label="Filtrar lançamentos por tipo" className="flex items-center gap-1.5">
                {(
                  [
                    ['TODOS', 'Todos'],
                    ['DIZIMO', 'Dízimos'],
                    ['OFERTA', 'Ofertas'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={filterTipo === val}
                    onClick={() => setFilterTipo(val)}
                    className={`min-h-9 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors duration-150 ${
                      filterTipo === val
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-foreground border-border hover:bg-accent'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div
                aria-hidden="true"
                className="hidden md:grid md:grid-cols-[2fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-muted/40 border-b border-border text-xs font-medium text-muted-foreground"
              >
                <span>Identificação / Finalidade</span>
                <span>Data</span>
                <span>Meio de pagamento</span>
                <span className="text-right">Valor</span>
              </div>

              <div className="divide-y divide-border">
                {filteredTransactions.map((tx) => {
                  const metodoLegivel = tx.formaPagamento.replace(/_/g, ' ')
                  return (
                    <div
                      key={tx.id}
                      className="p-4 sm:px-5 grid grid-cols-[1fr_auto] md:grid-cols-[2fr_1fr_1fr_auto] items-center gap-x-4 gap-y-2 hover:bg-accent/40 transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                            tx.tipo === 'DIZIMO'
                              ? 'bg-success-soft text-success-ink border-success-border'
                              : 'bg-brand-gold-soft text-brand-gold-ink border-brand-gold-border'
                          }`}
                        >
                          {tx.tipo === 'DIZIMO' ? (
                            <DollarSign aria-hidden="true" className="w-4 h-4" />
                          ) : (
                            <Gift aria-hidden="true" className="w-4 h-4" />
                          )}
                        </div>
                        <p className="text-foreground font-medium text-sm truncate">
                          {tx.tipo === 'DIZIMO' ? tx.membro : tx.descricao}
                        </p>
                      </div>

                      <p className="text-foreground font-semibold kpi-tabular text-sm text-right shrink-0 md:order-4">
                        {showValues ? formatCurrency(tx.valor) : '••••••'}
                      </p>

                      <div className="pl-12 md:pl-0 text-xs md:text-sm text-muted-foreground kpi-tabular md:order-2">
                        {tx.data}
                      </div>

                      <div className="justify-self-end md:justify-self-start md:order-3">
                        <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                          {metodoLegivel}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
