'use client'

import React, { useState } from 'react'
import { Search, Plus, Filter, User, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function MembrosScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('TODOS')

  const membros = [
    { id: 1, nome: 'João Silva', status: 'ATIVO', dizimista: true, telefone: '(11) 98765-4321' },
    { id: 2, nome: 'Maria Santos', status: 'ATIVO', dizimista: true, telefone: '(11) 98765-4322' },
    { id: 3, nome: 'Pedro Oliveira', status: 'INATIVO', dizimista: false, telefone: '(11) 98765-4323' },
    { id: 4, nome: 'Ana Costa', status: 'ATIVO', dizimista: true, telefone: '(11) 98765-4324' },
    { id: 5, nome: 'Carlos Gomes', status: 'ATIVO', dizimista: false, telefone: '(11) 98765-4325' },
  ]

  const filteredMembros = membros.filter(m => {
    const matchSearch = m.nome.toLowerCase().includes(searchTerm.toLowerCase())
    const matchFilter = filterStatus === 'TODOS' || m.status === filterStatus
    return matchSearch && matchFilter
  })

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b border-border/80 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto space-y-3">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Membros</h1>

          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <label htmlFor="membros-search" className="sr-only">
                Buscar membro
              </label>
              <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="membros-search"
                type="text"
                placeholder="Buscar membro..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-11 rounded-lg border-border/80 bg-background text-foreground placeholder:text-muted-foreground text-sm"
              />
            </div>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Filtrar membros"
              className="min-w-[44px] min-h-[44px] rounded-lg border-border/80 bg-background hover:bg-muted/60 transition-colors duration-150"
            >
              <Filter aria-hidden="true" className="w-4 h-4" />
            </Button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {['TODOS', 'ATIVO', 'INATIVO'].map(status => (
              <button
                key={status}
                type="button"
                aria-pressed={filterStatus === status}
                onClick={() => setFilterStatus(status)}
                className={`px-3.5 py-1.5 rounded-full whitespace-nowrap text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  filterStatus === status
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-background text-foreground border border-border/80 hover:bg-muted/50'
                }`}
              >
                {status === 'TODOS' ? 'Todos' : status === 'ATIVO' ? 'Ativos' : 'Inativos'}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto space-y-2.5">
          {filteredMembros.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center rounded-xl border border-dashed border-border/80 bg-card/50">
              <User aria-hidden="true" className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-foreground font-medium">Nenhum membro encontrado</p>
              <p className="text-muted-foreground text-sm mt-1">Tente outro termo de busca</p>
            </div>
          ) : (
            filteredMembros.map((membro) => (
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
                className="bg-card border border-border/80 rounded-xl p-4 shadow-xs flex items-center justify-between gap-4 hover:border-primary/40 hover:shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-foreground font-semibold text-base truncate">{membro.nome}</h3>
                    {membro.dizimista && (
                      <Heart role="img" aria-label="Dizimista" className="w-4 h-4 fill-emerald-600 text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-muted-foreground text-sm font-mono tabular-nums">{membro.telefone}</p>
                  <div className="flex gap-2 mt-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                        membro.status === 'ATIVO'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                          : 'bg-muted text-muted-foreground border-border/80'
                      }`}
                    >
                      {membro.status === 'ATIVO' ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <User aria-hidden="true" className="w-5 h-5 text-primary" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* FAB - Sticky Action Button */}
      <div className="sticky bottom-0 z-10 flex justify-end p-4 pointer-events-none">
        <Button
          type="button"
          aria-label="Novo membro"
          onClick={() => onNavigate?.('novo-membro')}
          className="pointer-events-auto rounded-full w-14 h-14 shadow-md flex items-center justify-center bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-150 active:scale-[0.96]"
          size="lg"
        >
          <Plus aria-hidden="true" className="w-6 h-6" />
        </Button>
      </div>
    </div>
  )
}
