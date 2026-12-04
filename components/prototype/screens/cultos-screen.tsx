'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Calendar, ChevronRight, Plus, Search, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CultosScreenProps {
  onNavigate: (screen: string, data?: Record<string, unknown>) => void
}

const cultosMock = [
  {
    id: '1',
    tema: 'A Fe que Move Montanhas',
    dataHora: '20/04/2026 19:00',
    status: 'AGENDADO',
    totalPessoas: null,
  },
  {
    id: '2',
    tema: 'O Poder da Oracao',
    dataHora: '13/04/2026 19:00',
    status: 'EM_ANDAMENTO',
    totalPessoas: 89,
  },
  {
    id: '3',
    tema: 'Graca Abundante',
    dataHora: '06/04/2026 19:00',
    status: 'FINALIZADO',
    totalPessoas: 124,
  },
  {
    id: '4',
    tema: 'Amor Incondicional',
    dataHora: '30/03/2026 19:00',
    status: 'FINALIZADO',
    totalPessoas: 98,
  },
]

const statusConfig = {
  AGENDADO: {
    label: 'Agendado',
    className: 'bg-secondary text-secondary-foreground border border-border',
  },
  EM_ANDAMENTO: {
    label: 'Em Andamento',
    className: 'bg-brand-gold-soft text-brand-gold-ink border border-brand-gold-border',
  },
  FINALIZADO: {
    label: 'Finalizado',
    className: 'bg-success-soft text-success-ink border border-success-border',
  },
} as const

export function CultosScreen({ onNavigate }: CultosScreenProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string | null>(null)

  const filteredCultos = cultosMock.filter((culto) => {
    const matchesSearch = culto.tema.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = !filterStatus || culto.status === filterStatus
    return matchesSearch && matchesFilter
  })

  return (
    <div className="flex-1 bg-background pb-10">
      {/* Cabeçalho Editorial da Agenda de Cultos */}
      <header className="bg-card px-4 sm:px-6 lg:px-8 py-5 border-b border-border">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">Cultos</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Liturgias agendadas, cultos em andamento e atas encerradas
              </p>
            </div>
            <Button
              type="button"
              className="gap-1.5"
              onClick={() => onNavigate('novo-culto')}
            >
              <Plus aria-hidden="true" className="w-4 h-4" />
              <span>Novo</span>
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <label htmlFor="cultos-search" className="sr-only">
                Buscar culto por tema
              </label>
              <Search
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
              />
              <Input
                id="cultos-search"
                placeholder="Buscar por tema..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div
              role="group"
              aria-label="Filtrar cultos por situação"
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              {(
                [
                  [null, 'Todos'],
                  ['EM_ANDAMENTO', 'Em Andamento'],
                  ['AGENDADO', 'Agendados'],
                  ['FINALIZADO', 'Finalizados'],
                ] as const
              ).map(([value, label]) => {
                const active = filterStatus === value
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilterStatus(value)}
                    className={cn(
                      'min-h-10 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors duration-150',
                      active
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-foreground border-border hover:bg-accent',
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Livro de Cultos (Data Table Responsiva em DOM Único) */}
      <section aria-label="Programação de cultos" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h2 className="sr-only">Lista de cultos</h2>

        {filteredCultos.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-xl border border-dashed border-border bg-card space-y-3">
            <div className="w-11 h-11 rounded-full bg-muted flex items-center justify-center mx-auto">
              <Calendar aria-hidden="true" className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-foreground font-medium text-sm">Nenhum culto encontrado</p>
              <p className="text-muted-foreground text-xs">
                Ajuste o termo pesquisado ou exiba todas as situações.
              </p>
            </div>
            {(searchTerm || filterStatus) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm('')
                  setFilterStatus(null)
                }}
              >
                Limpar filtros
              </Button>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div
              aria-hidden="true"
              className="hidden md:grid md:grid-cols-[2.2fr_1.2fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-muted/40 border-b border-border text-xs font-medium text-muted-foreground"
            >
              <span>Tema do culto</span>
              <span>Data e horário</span>
              <span>Frequência</span>
              <span>Situação</span>
              <span className="text-right">Ação</span>
            </div>

            <div className="divide-y divide-border">
              {filteredCultos.map((culto) => {
                const status = statusConfig[culto.status as keyof typeof statusConfig] ?? {
                  label: culto.status,
                  className: 'bg-muted text-muted-foreground',
                }

                return (
                  <article
                    key={culto.id}
                    className={cn(
                      'relative p-4 sm:px-5 md:grid md:grid-cols-[2.2fr_1.2fr_1fr_1fr_auto] md:items-center flex items-center justify-between gap-3 hover:bg-accent/45 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-inset has-[button:focus-visible]:ring-ring transition-colors duration-150',
                      culto.status === 'EM_ANDAMENTO' && 'border-l-4 border-l-brand-gold',
                    )}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="md:hidden mb-1">
                        <Badge className={cn('font-medium text-xs', status.className)}>
                          {status.label}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-foreground text-base truncate">
                        <button
                          type="button"
                          aria-label={`Abrir detalhes do culto ${culto.tema}`}
                          onClick={() => onNavigate('culto-detalhe', { cultoId: culto.id })}
                          className="text-left hover:text-primary after:absolute after:inset-0 focus-visible:outline-none"
                        >
                          {culto.tema}
                        </button>
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground md:hidden">
                        <span className="inline-flex items-center gap-1">
                          <Calendar aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                          <span className="kpi-tabular">{culto.dataHora}</span>
                        </span>
                        {culto.totalPessoas !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Users aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              <span className="kpi-tabular">{culto.totalPessoas}</span> pessoas
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar aria-hidden="true" className="w-4 h-4 shrink-0" />
                      <span className="kpi-tabular">{culto.dataHora}</span>
                    </div>

                    <div className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground">
                      {culto.totalPessoas !== null ? (
                        <>
                          <Users aria-hidden="true" className="w-4 h-4 shrink-0" />
                          <span>
                            <span className="kpi-tabular">{culto.totalPessoas}</span> pessoas
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">Aguardando abertura</span>
                      )}
                    </div>

                    <div className="hidden md:block">
                      <Badge className={cn('font-medium text-xs', status.className)}>
                        {status.label}
                      </Badge>
                    </div>

                    <ChevronRight
                      aria-hidden="true"
                      className="w-5 h-5 text-muted-foreground shrink-0 justify-self-end"
                    />
                  </article>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
