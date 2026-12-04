'use client'

import React, { useState } from 'react'
import { ChevronRight, Filter, Heart, Plus, Search, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

export function MembrosScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('TODOS')
  const [apenasDizimistas, setApenasDizimistas] = useState(false)

  const membros = [
    { id: 1, nome: 'João Silva', status: 'ATIVO', dizimista: true, telefone: '(11) 98765-4321' },
    { id: 2, nome: 'Maria Santos', status: 'ATIVO', dizimista: true, telefone: '(11) 98765-4322' },
    { id: 3, nome: 'Pedro Oliveira', status: 'INATIVO', dizimista: false, telefone: '(11) 98765-4323' },
    { id: 4, nome: 'Ana Costa', status: 'ATIVO', dizimista: true, telefone: '(11) 98765-4324' },
    { id: 5, nome: 'Carlos Gomes', status: 'ATIVO', dizimista: false, telefone: '(11) 98765-4325' },
  ]

  const filteredMembros = membros.filter((m) => {
    const matchSearch = m.nome.toLowerCase().includes(searchTerm.toLowerCase())
    const matchFilter = filterStatus === 'TODOS' || m.status === filterStatus
    const matchDizimista = !apenasDizimistas || m.dizimista
    return matchSearch && matchFilter && matchDizimista
  })

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background text-foreground pb-10">
      {/* Cabeçalho Editorial do Rol de Membros */}
      <header className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">Membros</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Rol congregacional, contatos pastorais e situação cadastral
              </p>
            </div>

            <Button
              type="button"
              aria-label="Novo membro"
              onClick={() => onNavigate?.('novo-membro')}
              className="gap-1.5"
            >
              <Plus aria-hidden="true" className="w-4 h-4" />
              <span className="hidden sm:inline">Novo membro</span>
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex gap-2 flex-1">
              <div className="flex-1 relative">
                <label htmlFor="membros-search" className="sr-only">
                  Buscar membro
                </label>
                <Search
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                />
                <Input
                  id="membros-search"
                  type="text"
                  placeholder="Buscar membro..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant={apenasDizimistas ? 'default' : 'outline'}
                    aria-label="Filtrar membros"
                  >
                    <Filter aria-hidden="true" className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72 p-4 space-y-3">
                  <p className="text-sm font-semibold text-foreground">Refinar listagem</p>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <Label htmlFor="filtro-dizimistas" className="text-sm cursor-pointer">
                      Apenas membros dizimistas
                    </Label>
                    <Switch
                      id="filtro-dizimistas"
                      aria-label="Apenas membros dizimistas"
                      checked={apenasDizimistas}
                      onCheckedChange={setApenasDizimistas}
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div
              role="group"
              aria-label="Filtrar membros por situação"
              className="flex gap-1.5 overflow-x-auto pb-0.5"
            >
              {(['TODOS', 'ATIVO', 'INATIVO'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={filterStatus === status}
                  onClick={() => setFilterStatus(status)}
                  className={`min-h-10 px-3.5 py-1.5 rounded-full whitespace-nowrap text-xs font-medium border transition-colors duration-150 ${
                    filterStatus === status
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-border hover:bg-accent'
                  }`}
                >
                  {status === 'TODOS' ? 'Todos' : status === 'ATIVO' ? 'Ativos' : 'Inativos'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Rol de Membros (Data Table Responsiva em DOM Único) */}
      <section aria-label="Rol de membros" className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <h2 className="sr-only">Lista de membros</h2>

        <div className="max-w-6xl mx-auto">
          {filteredMembros.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center rounded-xl border border-dashed border-border bg-card">
              <User aria-hidden="true" className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-foreground font-medium">Nenhum membro encontrado</p>
              <p className="text-muted-foreground text-sm mt-1">Tente outro termo de busca</p>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div
                aria-hidden="true"
                className="hidden md:grid md:grid-cols-[2.2fr_1.3fr_1fr_auto] gap-4 px-5 py-3 bg-muted/40 border-b border-border text-xs font-medium text-muted-foreground"
              >
                <span>Membro</span>
                <span>Telefone</span>
                <span>Situação</span>
                <span className="text-right">Ficha</span>
              </div>

              <div className="divide-y divide-border">
                {filteredMembros.map((membro) => (
                  <div
                    key={membro.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Abrir perfil de ${membro.nome}`}
                    onClick={() => onNavigate?.('membro-detalhe')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onNavigate?.('membro-detalhe')
                      }
                    }}
                    className="p-4 sm:px-5 grid grid-cols-[1fr_auto] md:grid-cols-[2.2fr_1.3fr_1fr_auto] items-center gap-x-4 gap-y-1.5 hover:bg-accent/45 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-display font-semibold text-sm shrink-0">
                        {membro.nome.charAt(0)}
                      </div>
                      <div className="flex items-center gap-2 min-w-0">
                        <h3 className="text-foreground font-semibold text-base truncate">
                          {membro.nome}
                        </h3>
                        {membro.dizimista && (
                          <Heart
                            role="img"
                            aria-label="Dizimista"
                            className="w-4 h-4 fill-success text-success-ink shrink-0"
                          />
                        )}
                      </div>
                    </div>

                    <div className="md:order-3 justify-self-end md:justify-self-start">
                      <span
                        className={`inline-flex text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                          membro.status === 'ATIVO'
                            ? 'bg-success-soft text-success-ink border-success-border'
                            : 'bg-secondary text-secondary-foreground border-border'
                        }`}
                      >
                        {membro.status === 'ATIVO' ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>

                    <div className="pl-13 md:pl-0 text-xs md:text-sm text-muted-foreground kpi-tabular col-span-2 md:col-span-1 md:order-2">
                      {membro.telefone}
                    </div>

                    <ChevronRight
                      aria-hidden="true"
                      className="hidden md:block md:order-4 w-4 h-4 text-muted-foreground justify-self-end"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
