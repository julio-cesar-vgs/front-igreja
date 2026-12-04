'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Music,
  Plus,
  Users,
  Wallet,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface CultoDetalheScreenProps {
  onBack: () => void
  onNavigate: (screen: string, data?: Record<string, unknown>) => void
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

export function CultoDetalheScreen({ onBack, onNavigate }: CultoDetalheScreenProps) {
  const [activeTab, setActiveTab] = useState('resumo')
  const [cooperadores, setCooperadores] = useState([
    { id: '1', nome: 'Jose Carlos', cargo: 'Porteiro' },
    { id: '2', nome: 'Maria Lucia', cargo: 'Recepcao' },
  ])
  const [visitantes, setVisitantes] = useState([
    { id: '1', nome: 'Roberto Lima', telefone: '(11) 99999-0001' },
  ])
  const [personModal, setPersonModal] = useState<null | 'cooperador' | 'visitante'>(null)
  const [personNome, setPersonNome] = useState('')
  const [personExtra, setPersonExtra] = useState('')

  const cultoData = {
    id: '2',
    tema: 'O Poder da Oracao',
    dataHora: '13/04/2026 19:00',
    status: 'EM_ANDAMENTO',
    totalPessoas: 89,
    palavraInicial: 'Pr. Joao Silva',
    palavraFinal: 'Ev. Maria Santos',
    louvores: [
      { id: '1', nome: 'Ana Paula', hino: 'Grande e o Senhor' },
      { id: '2', nome: 'Carlos Eduardo', hino: 'Quao Grande es Tu' },
    ],
    financeiro: {
      totalDizimos: 3450.0,
      totalOfertas: 1280.0,
      conferido: false,
    },
  }

  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault()
    if (personNome.trim().length < 2) {
      toast.error('Informe o nome completo.')
      return
    }
    if (personModal === 'cooperador') {
      setCooperadores((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          nome: personNome.trim(),
          cargo: personExtra.trim() || 'Cooperador',
        },
      ])
      toast.success('Cooperador escalado no culto')
    } else if (personModal === 'visitante') {
      setVisitantes((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          nome: personNome.trim(),
          telefone: personExtra.trim() || 'Sem telefone',
        },
      ])
      toast.success('Visitante registrado para boas-vindas')
    }
    setPersonNome('')
    setPersonExtra('')
    setPersonModal(null)
  }

  return (
    <div className="flex-1 bg-background pb-10">
      {/* Cabeçalho Editorial Unificado (Substitui o antigo bloco azul arredondado) */}
      <header className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex items-start gap-3">
            <button
              type="button"
              aria-label="Voltar"
              onClick={onBack}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-border bg-background hover:bg-accent transition-colors duration-150 shrink-0"
            >
              <ArrowLeft aria-hidden="true" className="w-5 h-5 text-foreground" />
            </button>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-brand-gold-soft text-brand-gold-ink border border-brand-gold-border font-medium">
                  Em Andamento
                </Badge>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar aria-hidden="true" className="w-3.5 h-3.5" />
                  <span className="kpi-tabular">{cultoData.dataHora}</span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                {cultoData.tema}
              </h1>
            </div>
          </div>

          {/* Faixa Resumo do Culto (Responsiva em 320px sem estourar valores) */}
          <div className="rounded-xl border border-border bg-background grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
            <div className="px-4 py-3 flex sm:block items-baseline justify-between">
              <p className="text-xs font-medium text-muted-foreground">Pessoas</p>
              <p className="text-xl sm:text-2xl font-semibold text-foreground kpi-tabular sm:mt-1">
                {cultoData.totalPessoas}
              </p>
            </div>
            <div className="px-4 py-3 flex sm:block items-baseline justify-between">
              <p className="text-xs font-medium text-muted-foreground">Dizimos</p>
              <p className="text-xl sm:text-2xl font-semibold text-success-ink kpi-tabular whitespace-nowrap sm:mt-1">
                {formatCurrency(cultoData.financeiro.totalDizimos)}
              </p>
            </div>
            <div className="px-4 py-3 flex sm:block items-baseline justify-between">
              <p className="text-xs font-medium text-muted-foreground">Ofertas</p>
              <p className="text-xl sm:text-2xl font-semibold text-brand-gold-ink kpi-tabular whitespace-nowrap sm:mt-1">
                {formatCurrency(cultoData.financeiro.totalOfertas)}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Abas da Ficha Litúrgica */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="overflow-x-auto pb-1">
            <TabsList className="w-full min-w-[300px] grid grid-cols-4 min-h-11 rounded-xl bg-muted p-1">
              <TabsTrigger value="resumo" className="rounded-lg text-sm">
                Resumo
              </TabsTrigger>
              <TabsTrigger value="louvores" className="rounded-lg text-sm">
                Louvores
              </TabsTrigger>
              <TabsTrigger value="pessoas" className="rounded-lg text-sm">
                Pessoas
              </TabsTrigger>
              <TabsTrigger value="financeiro" className="rounded-lg text-sm">
                Financeiro
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Aba Resumo */}
          <TabsContent value="resumo" className="mt-5 space-y-4">
            <section className="rounded-xl border border-border bg-card divide-y divide-border">
              <div className="flex justify-between items-center px-5 py-3.5 text-sm">
                <span className="text-muted-foreground">Palavra Inicial</span>
                <span className="font-semibold text-foreground">{cultoData.palavraInicial}</span>
              </div>
              <div className="flex justify-between items-center px-5 py-3.5 text-sm">
                <span className="text-muted-foreground">Palavra Final</span>
                <span className="font-semibold text-foreground">{cultoData.palavraFinal}</span>
              </div>
              <div className="flex justify-between items-center px-5 py-3.5 text-sm">
                <span className="text-muted-foreground">Louvores</span>
                <span className="font-semibold text-foreground kpi-tabular">
                  {cultoData.louvores.length}
                </span>
              </div>
              <div className="flex justify-between items-center px-5 py-3.5 text-sm">
                <span className="text-muted-foreground">Visitantes</span>
                <span className="font-semibold text-foreground kpi-tabular">{visitantes.length}</span>
              </div>
            </section>

            <div
              className={cn(
                'rounded-xl border border-border bg-card p-5 border-l-4 flex flex-wrap items-center justify-between gap-3',
                cultoData.financeiro.conferido ? 'border-l-success' : 'border-l-brand-gold',
              )}
            >
              <div className="flex items-center gap-3">
                {cultoData.financeiro.conferido ? (
                  <Check aria-hidden="true" className="w-5 h-5 text-success-ink" />
                ) : (
                  <AlertCircle aria-hidden="true" className="w-5 h-5 text-warning-ink" />
                )}
                <div>
                  <h2 className="font-semibold text-sm text-foreground">Conferencia</h2>
                  <p className="text-xs text-muted-foreground">
                    {cultoData.financeiro.conferido ? 'Conferido' : 'Pendente'}
                  </p>
                </div>
              </div>
              {!cultoData.financeiro.conferido && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onNavigate('conferencia')}
                >
                  Conferir
                </Button>
              )}
            </div>
          </TabsContent>

          {/* Aba Louvores */}
          <TabsContent value="louvores" className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-foreground">Ordem de louvor</h2>
              <Button
                type="button"
                variant="outline"
                onClick={() => onNavigate('adicionar-louvor')}
              >
                <Plus aria-hidden="true" className="w-4 h-4" />
                <span>Adicionar Louvor</span>
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
              {cultoData.louvores.map((louvor) => (
                <div key={louvor.id} className="p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Music aria-hidden="true" className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground">{louvor.nome}</p>
                    <p className="text-sm text-muted-foreground">{louvor.hino}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Aba Pessoas */}
          <TabsContent value="pessoas" className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Cooperadores */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-foreground">Cooperadores</h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Adicionar cooperador"
                  className="text-primary"
                  onClick={() => setPersonModal('cooperador')}
                >
                  <Plus aria-hidden="true" className="w-4 h-4" />
                  <span>Adicionar</span>
                </Button>
              </div>
              <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
                {cooperadores.map((coop) => (
                  <div key={coop.id} className="p-3.5 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Users aria-hidden="true" className="w-4 h-4 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-foreground">{coop.nome}</p>
                      <p className="text-xs text-muted-foreground">{coop.cargo}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Visitantes */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-foreground">Visitantes</h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Adicionar visitante"
                  className="text-primary"
                  onClick={() => setPersonModal('visitante')}
                >
                  <Plus aria-hidden="true" className="w-4 h-4" />
                  <span>Adicionar</span>
                </Button>
              </div>
              <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
                {visitantes.map((visit) => (
                  <div key={visit.id} className="p-3.5 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-brand-gold-soft border border-brand-gold-border flex items-center justify-center shrink-0">
                      <Users aria-hidden="true" className="w-4 h-4 text-brand-gold-ink" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-foreground">{visit.nome}</p>
                      <p className="text-xs text-muted-foreground kpi-tabular">{visit.telefone}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </TabsContent>

          {/* Aba Financeiro */}
          <TabsContent value="financeiro" className="mt-5 space-y-4">
            <div className="rounded-xl border border-border bg-card grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border overflow-hidden">
              <div className="p-5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Total Dizimos</p>
                  <Wallet aria-hidden="true" className="w-4 h-4 text-success-ink" />
                </div>
                <p className="text-xl font-semibold text-success-ink kpi-tabular">
                  {formatCurrency(cultoData.financeiro.totalDizimos)}
                </p>
              </div>

              <div className="p-5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Total Ofertas</p>
                  <Wallet aria-hidden="true" className="w-4 h-4 text-brand-gold-ink" />
                </div>
                <p className="text-xl font-semibold text-brand-gold-ink kpi-tabular">
                  {formatCurrency(cultoData.financeiro.totalOfertas)}
                </p>
              </div>

              <div className="p-5 space-y-1.5 bg-muted/30">
                <p className="text-sm font-medium text-muted-foreground">Total Geral</p>
                <p className="text-2xl font-semibold text-primary kpi-tabular">
                  {formatCurrency(
                    cultoData.financeiro.totalDizimos + cultoData.financeiro.totalOfertas,
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                className="min-h-12 gap-2"
                onClick={() => onNavigate('registrar-dizimo')}
              >
                <Plus aria-hidden="true" className="w-4 h-4" />
                <span>Registrar Dizimo</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-12 gap-2"
                onClick={() => onNavigate('registrar-oferta')}
              >
                <Plus aria-hidden="true" className="w-4 h-4" />
                <span>Registrar Oferta</span>
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog
        open={personModal !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPersonNome('')
            setPersonExtra('')
            setPersonModal(null)
          }
        }}
      >
        <DialogContent>
          <form onSubmit={handleAddPerson} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {personModal === 'cooperador'
                  ? 'Escalar cooperador no culto'
                  : 'Registrar visitante'}
              </DialogTitle>
              <DialogDescription>
                {personModal === 'cooperador'
                  ? 'Informe o obreiro e sua função durante a reunião.'
                  : 'Anote o nome e contato para boas-vindas pastorais.'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="culto-person-nome">Nome completo</Label>
                <Input
                  id="culto-person-nome"
                  value={personNome}
                  onChange={(e) => setPersonNome(e.target.value)}
                  placeholder="Ex: Marcos Vinícius"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="culto-person-extra">
                  {personModal === 'cooperador' ? 'Função / Posto' : 'Telefone (opcional)'}
                </Label>
                <Input
                  id="culto-person-extra"
                  value={personExtra}
                  onChange={(e) => setPersonExtra(e.target.value)}
                  placeholder={personModal === 'cooperador' ? 'Ex: Recepção' : '(11) 98888-0000'}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPersonNome('')
                  setPersonExtra('')
                  setPersonModal(null)
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">Salvar registro</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
