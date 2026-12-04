'use client'

import React, { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  ArrowUpRight,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Church,
  Clock,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'

interface DashboardScreenProps {
  onNavigate: (screen: string) => void
  privacyMode?: boolean
}

const CONGREGACOES = [
  { id: 'matriz', nome: 'Igreja Ipiranga - Matriz', tipo: 'Sede Principal' },
  { id: 'vila-carioca', nome: 'Congregação Vila Carioca', tipo: 'Filial Sul' },
  { id: 'sacoma', nome: 'Congregação Sacomã', tipo: 'Filial Leste' },
]

export function DashboardScreen({ onNavigate, privacyMode = false }: DashboardScreenProps) {
  const [congregacaoId, setCongregacaoId] = useState('matriz')
  const [congregacaoOpen, setCongregacaoOpen] = useState(false)

  const congregacaoAtual =
    CONGREGACOES.find((item) => item.id === congregacaoId) ?? CONGREGACOES[0]

  return (
    <div className="flex-1 bg-background pb-10">
      {/* Cabeçalho Editorial Operacional */}
      <header className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-6xl mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Bem-vindo,</p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground mt-0.5">
              Pastor Joao
            </h1>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5">
            <Popover open={congregacaoOpen} onOpenChange={setCongregacaoOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label={`Selecionar congregação. Atual: ${congregacaoAtual.nome}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background hover:bg-accent px-3.5 py-2 min-h-[48px] text-left transition-colors duration-150"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Church aria-hidden="true" className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {congregacaoAtual.nome}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {congregacaoAtual.tipo}
                    </p>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className="w-4 h-4 text-muted-foreground shrink-0"
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 p-1.5">
                <p className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
                  Alternar unidade congregacional
                </p>
                <div className="space-y-1">
                  {CONGREGACOES.map((item) => {
                    const selected = item.id === congregacaoAtual.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCongregacaoId(item.id)
                          setCongregacaoOpen(false)
                        }}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-150 ${
                          selected
                            ? 'bg-primary/10 text-primary font-semibold'
                            : 'text-foreground hover:bg-accent'
                        }`}
                      >
                        <div>
                          <p className="leading-snug">{item.nome}</p>
                          <p className="text-xs text-muted-foreground">{item.tipo}</p>
                        </div>
                        {selected && (
                          <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Notificações"
                  className="relative min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl border border-border bg-background hover:bg-accent transition-colors duration-150 shrink-0"
                >
                  <Bell aria-hidden="true" className="w-5 h-5 text-foreground" />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full ring-2 ring-background"
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">Avisos operacionais</p>
                  <span className="text-xs text-muted-foreground">Hoje</span>
                </div>
                <div className="divide-y divide-border text-sm">
                  <div className="py-2.5 space-y-1">
                    <p className="font-medium text-foreground">Conferência pendente no culto ativo</p>
                    <p className="text-xs text-muted-foreground">
                      O culto em andamento aguarda fechamento em quatro olhos.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('conferencia')}
                      className="text-xs font-semibold text-primary hover:underline pt-0.5"
                    >
                      Ir para conferência
                    </button>
                  </div>
                  <div className="pt-2.5 space-y-1">
                    <p className="font-medium text-foreground">Escala dominical confirmada</p>
                    <p className="text-xs text-muted-foreground">
                      Portaria, recepção e ministério de louvor completos para domingo às 19h.
                    </p>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Faixa Editorial de Mordomia & Membresia (Surface Ladder com Hairlines) */}
        <section
          aria-label="Indicadores principais"
          className="rounded-xl border border-border bg-card overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border"
        >
          {/* Indicador 1: Membros Ativos */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Abrir lista de Membros Ativos"
            className="p-5 sm:p-6 hover:bg-accent/50 transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            onClick={() => onNavigate('membros')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onNavigate('membros')
              }
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-muted-foreground">Membros Ativos</span>
              <Users aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
            </div>
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <p className="text-2xl xl:text-3xl font-semibold text-foreground kpi-tabular whitespace-nowrap">
                156
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary whitespace-nowrap">
                <span>Rol completo</span>
                <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
              </span>
            </div>
          </div>

          {/* Indicador 2: Entradas do Mês */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Abrir módulo Financeiro"
            className="p-5 sm:p-6 hover:bg-accent/50 transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            onClick={() => onNavigate('financeiro')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onNavigate('financeiro')
              }
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-muted-foreground">Este Mes</span>
              <Wallet aria-hidden="true" className="w-4 h-4 text-success-ink shrink-0" />
            </div>
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <p className="text-2xl xl:text-3xl font-semibold text-foreground kpi-tabular whitespace-nowrap">
                {privacyMode ? '••••••••' : 'R$ 12.450'}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-success-ink whitespace-nowrap">
                <span>Livro-caixa</span>
                <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
              </span>
            </div>
          </div>

          {/* Indicador 3: Evolução Mensal */}
          <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 bg-muted/25">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-foreground">Crescimento</p>
                <p className="text-xs text-muted-foreground">Comparado ao mês anterior</p>
              </div>
              <TrendingUp aria-hidden="true" className="w-4 h-4 text-success-ink shrink-0" />
            </div>
            <div className="flex items-center justify-between gap-3">
              <Badge
                variant="secondary"
                className="bg-success-soft text-success-ink border border-success-border kpi-tabular font-semibold px-2.5 py-1 text-sm"
              >
                +12%
              </Badge>
              <span className="text-xs text-muted-foreground">Frequência e fidelidade</span>
            </div>
          </div>
        </section>

        {/* Corpo Principal em 2 Colunas Assimétricas: Pauta Litúrgica (7) + Mesa de Ações (5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coluna Esquerda: Próximo Culto & Pendência de Governança */}
          <section aria-labelledby="heading-proximo-culto" className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="heading-proximo-culto" className="text-lg font-semibold text-foreground">
                Proximo Culto
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('cultos')}
                className="min-h-10 px-2.5 py-1.5 text-primary hover:bg-primary/10 font-medium text-sm transition-colors duration-150 rounded-lg"
              >
                Ver todos
              </button>
            </div>

            <div className="rounded-xl border border-border border-l-4 border-l-primary bg-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-brand-gold-soft text-brand-gold-ink border border-brand-gold-border font-medium">
                      Em 2 dias
                    </Badge>
                    <span className="text-xs text-muted-foreground">Santa Ceia & Família</span>
                  </div>
                  <h3 className="font-semibold text-foreground text-lg pt-1">
                    Culto de Domingo
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Tema: A Fe que Move Montanhas
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('culto-detalhe')}
                >
                  Abrir ficha
                </Button>
              </div>

              <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
                <div className="inline-flex items-center gap-2">
                  <Calendar aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                  <span>Domingo, 20/04 as 19h</span>
                </div>
                <div className="inline-flex items-center gap-2">
                  <Clock aria-hidden="true" className="w-4 h-4 shrink-0" />
                  <span>Recepção abre às 18h30</span>
                </div>
              </div>
            </div>

            {/* Chamada Contextual de Governança 4 Olhos */}
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-warning-soft text-warning-ink border border-warning-border flex items-center justify-center shrink-0">
                  <ShieldCheck aria-hidden="true" className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-foreground">
                    Conferência em quatro olhos disponível
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Valide a contagem física junto ao segundo conferente para lacrar o relatório semanal.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 self-start sm:self-center"
                onClick={() => onNavigate('conferencia')}
              >
                Revisar caixa
              </Button>
            </div>
          </section>

          {/* Coluna Direita: Mesa de Operações Rápidas */}
          <section aria-labelledby="heading-acoes-rapidas" className="lg:col-span-5 space-y-4">
            <div>
              <h2 id="heading-acoes-rapidas" className="text-lg font-semibold text-foreground">
                Acoes Rapidas
              </h2>
            </div>

            <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
              <div className="relative p-4 flex items-center justify-between gap-3 hover:bg-accent/60 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-inset has-[button:focus-visible]:ring-ring transition-colors duration-150 min-h-[60px]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Church aria-hidden="true" className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('novo-culto')}
                      className="text-sm font-semibold text-foreground whitespace-nowrap after:absolute after:inset-0 text-left focus-visible:outline-none"
                    >
                      Novo Culto
                    </button>
                    <p className="text-xs text-muted-foreground truncate">
                      Iniciar liturgia ao vivo ou agendar reunião
                    </p>
                  </div>
                </div>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>

              <div className="relative p-4 flex items-center justify-between gap-3 hover:bg-accent/60 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-inset has-[button:focus-visible]:ring-ring transition-colors duration-150 min-h-[60px]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Users aria-hidden="true" className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('novo-membro')}
                      className="text-sm font-semibold text-foreground whitespace-nowrap after:absolute after:inset-0 text-left focus-visible:outline-none"
                    >
                      Novo Membro
                    </button>
                    <p className="text-xs text-muted-foreground truncate">
                      Cadastrar ficha pastoral e contato
                    </p>
                  </div>
                </div>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>

              <div className="relative p-4 flex items-center justify-between gap-3 hover:bg-accent/60 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-inset has-[button:focus-visible]:ring-ring transition-colors duration-150 min-h-[60px]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-success-soft text-success-ink flex items-center justify-center shrink-0">
                    <Wallet aria-hidden="true" className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('registrar-dizimo')}
                      className="text-sm font-semibold text-foreground whitespace-nowrap after:absolute after:inset-0 text-left focus-visible:outline-none"
                    >
                      Registrar Dizimo
                    </button>
                    <p className="text-xs text-muted-foreground truncate">
                      Lançar entrada identificada no culto
                    </p>
                  </div>
                </div>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>

              <div className="relative p-4 flex items-center justify-between gap-3 hover:bg-accent/60 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-inset has-[button:focus-visible]:ring-ring transition-colors duration-150 min-h-[60px]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-secondary text-secondary-foreground flex items-center justify-center shrink-0">
                    <TrendingUp aria-hidden="true" className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('relatorios')}
                      className="text-sm font-semibold text-foreground whitespace-nowrap after:absolute after:inset-0 text-left focus-visible:outline-none"
                    >
                      Relatorios
                    </button>
                    <p className="text-xs text-muted-foreground truncate">
                      Consultar balancete mensal e entradas
                    </p>
                  </div>
                </div>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
