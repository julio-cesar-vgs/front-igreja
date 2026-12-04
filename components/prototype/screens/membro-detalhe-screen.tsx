'use client'

import React, { useState } from 'react'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Calendar,
  Edit,
  Heart,
  Mail,
  MapPin,
  Phone,
  Printer,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'

export function MembroDetalheScreen({ onBack }: { onBack: () => void }) {
  const [isFavorited, setIsFavorited] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [membro, setMembro] = useState({
    id: 1,
    nome: 'João Silva Santos',
    email: 'joao.silva@email.com',
    telefone: '(11) 98765-4321',
    endereco: 'Rua Principal, 123 · São Paulo, SP',
    dataNascimento: '15/06/1980',
    dataMembresia: '10/01/2015',
    status: 'ATIVO',
    dizimista: true,
    observacoes: 'Membro ativo e comprometido. Participa do ministério de louvor.',
    dizimosAno: 12,
    totalDizimos: 'R$ 6.240,00',
  })

  const [draftTelefone, setDraftTelefone] = useState(membro.telefone)
  const [draftEmail, setDraftEmail] = useState(membro.email)
  const [draftObs, setDraftObs] = useState(membro.observacoes)

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    setMembro((prev) => ({
      ...prev,
      telefone: draftTelefone.trim() || prev.telefone,
      email: draftEmail.trim() || prev.email,
      observacoes: draftObs.trim(),
    }))
    setIsEditing(false)
    toast.success('Ficha pastoral atualizada')
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background text-foreground">
      {/* Cabeçalho Editorial da Ficha Pastoral */}
      <header className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Voltar"
              onClick={onBack}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-border bg-background hover:bg-accent rounded-lg transition-colors duration-150 shrink-0"
            >
              <ArrowLeft aria-hidden="true" className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">
                Perfil do Membro
              </h1>
              <p className="text-xs text-muted-foreground">
                Registro cadastral e histórico de contribuições
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label={isFavorited ? 'Remover dos favoritos' : 'Favoritar membro'}
            aria-pressed={isFavorited}
            onClick={() => setIsFavorited(!isFavorited)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-border bg-background hover:bg-accent rounded-lg transition-colors duration-150 shrink-0"
          >
            <Heart
              aria-hidden="true"
              className={`w-5 h-5 ${isFavorited ? 'fill-primary text-primary' : 'text-foreground'}`}
            />
          </button>
        </div>
      </header>

      {/* Conteúdo Estruturado */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Resumo de Identificação (Sem degradê pesado e com contraste AA/AAA) */}
          <section className="rounded-xl border border-border bg-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-16 h-16 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                <span className="text-2xl font-display font-bold">{membro.nome.charAt(0)}</span>
              </div>
              <div className="min-w-0 space-y-1">
                <h2 className="text-xl sm:text-2xl font-semibold text-foreground truncate">
                  {membro.nome}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Membro desde <span className="kpi-tabular">{membro.dataMembresia}</span>
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-xs bg-success-soft text-success-ink border border-success-border px-2.5 py-0.5 rounded-full font-medium">
                    {membro.status === 'ATIVO' ? 'Ativo' : membro.status}
                  </span>
                  {membro.dizimista && (
                    <span className="text-xs bg-brand-gold-soft text-brand-gold-ink border border-brand-gold-border px-2.5 py-0.5 rounded-full font-medium">
                      Dizimista
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div data-no-print="true" className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (typeof window !== 'undefined' && typeof window.print === 'function') {
                    window.print()
                  }
                }}
              >
                <Printer aria-hidden="true" className="w-4 h-4" />
                <span>Declaração</span>
              </Button>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contato */}
            <section className="bg-card border border-border rounded-xl p-5 space-y-4">
              <h2 className="font-semibold text-base text-foreground">Contato</h2>
              <dl className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <Phone aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <div>
                    <dt className="text-muted-foreground text-xs">Telefone</dt>
                    <dd className="text-foreground font-medium kpi-tabular mt-0.5">
                      {membro.telefone}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <div className="min-w-0">
                    <dt className="text-muted-foreground text-xs">E-mail</dt>
                    <dd className="text-foreground font-medium break-all mt-0.5">{membro.email}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <div>
                    <dt className="text-muted-foreground text-xs">Endereço residencial</dt>
                    <dd className="text-foreground font-medium mt-0.5">{membro.endereco}</dd>
                  </div>
                </div>
              </dl>
            </section>

            {/* Dados Pessoais & Contribuições */}
            <div className="space-y-6">
              <section className="bg-card border border-border rounded-xl p-5 space-y-4">
                <h2 className="font-semibold text-base text-foreground">Informações pessoais</h2>
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Calendar aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-1" />
                    <div>
                      <dt className="text-muted-foreground text-xs">Nascimento</dt>
                      <dd className="text-foreground font-medium kpi-tabular mt-0.5">
                        {membro.dataNascimento}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Calendar aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-1" />
                    <div>
                      <dt className="text-muted-foreground text-xs">Membresia</dt>
                      <dd className="text-foreground font-medium kpi-tabular mt-0.5">
                        {membro.dataMembresia}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>

              <section className="bg-card border border-border rounded-xl p-5 space-y-3">
                <h2 className="font-semibold text-base text-foreground">Contribuições</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-success-soft border border-success-border rounded-lg p-3.5">
                    <p className="text-muted-foreground text-xs">
                      Dízimos no exercício
                    </p>
                    <p className="text-lg font-semibold text-success-ink kpi-tabular mt-1">
                      {membro.dizimosAno}
                    </p>
                  </div>
                  <div className="bg-secondary border border-border rounded-lg p-3.5">
                    <p className="text-muted-foreground text-xs">Total acumulado</p>
                    <p className="text-lg font-semibold text-primary kpi-tabular mt-1">
                      {membro.totalDizimos}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Observações Pastorais */}
          {membro.observacoes && (
            <section className="bg-card border border-border rounded-xl p-5 space-y-2">
              <h2 className="font-semibold text-base text-foreground">Observações pastorais</h2>
              <p className="text-foreground text-sm leading-relaxed">{membro.observacoes}</p>
            </section>
          )}
        </div>
      </div>

      {/* Rodapé de Edição */}
      <footer
        data-no-print="true"
        className="sticky bottom-0 z-10 bg-card/95 backdrop-blur border-t border-border px-4 sm:px-6 lg:px-8 py-4"
      >
        <div className="max-w-4xl mx-auto flex justify-end">
          <Button
            type="button"
            size="lg"
            className="w-full sm:w-auto sm:min-w-[180px]"
            onClick={() => {
              setDraftTelefone(membro.telefone)
              setDraftEmail(membro.email)
              setDraftObs(membro.observacoes)
              setIsEditing(true)
            }}
          >
            <Edit aria-hidden="true" className="w-4 h-4" />
            <span>Editar</span>
          </Button>
        </div>
      </footer>

      <Sheet open={isEditing} onOpenChange={setIsEditing}>
        <SheetContent side="right" className="w-full sm:max-w-md px-6 py-6 overflow-y-auto">
          <form onSubmit={handleSaveEdit} className="flex flex-col h-full gap-5">
            <SheetHeader className="p-0">
              <SheetTitle className="text-xl">Editar ficha pastoral</SheetTitle>
              <SheetDescription>
                Atualize os contatos e anotações de acompanhamento de {membro.nome}.
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-membro-tel">Telefone</Label>
                <Input
                  id="edit-membro-tel"
                  value={draftTelefone}
                  onChange={(e) => setDraftTelefone(e.target.value)}
                  className="kpi-tabular"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-membro-email">E-mail</Label>
                <Input
                  id="edit-membro-email"
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-membro-obs">Observações pastorais</Label>
                <Textarea
                  id="edit-membro-obs"
                  rows={4}
                  value={draftObs}
                  onChange={(e) => setDraftObs(e.target.value)}
                />
              </div>
            </div>

            <SheetFooter className="p-0 pt-4 sm:flex-row sm:justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar alterações</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
