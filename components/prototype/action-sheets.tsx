'use client'

import React, { useState } from 'react'
import { z } from 'zod'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ApiError } from '@/lib/api-client'
import { churchWebApi } from '@/lib/church-api'
import { enqueueOfflineOperation } from '@/lib/offline-queue'
import { parsePtBrCurrency } from '@/components/prototype/screens/conferencia-screen'
import { Contrast, Eye, EyeOff, LogOut, Moon, ShieldCheck, Sun, Type } from 'lucide-react'

export type QuickSheetKind =
  | null
  | 'novo-culto'
  | 'novo-membro'
  | 'registrar-dizimo'
  | 'registrar-oferta'
  | 'adicionar-louvor'
  | 'menu'

interface ActionSheetsProps {
  activeSheet: QuickSheetKind
  onClose: () => void
  onNavigate?: (screen: string) => void
  onLogout?: () => void
  privacyMode?: boolean
  onTogglePrivacy?: () => void
  isDark?: boolean
  onToggleDark?: () => void
  highContrast?: boolean
  onToggleHighContrast?: () => void
  largeFont?: boolean
  onToggleLargeFont?: () => void
}

const cultoSchema = z.object({
  tema: z.string().trim().min(3, 'Informe o tema ou ocasião do culto.'),
  dataHora: z.string().trim().min(5, 'Informe a data e o horário previstos.'),
  preletor: z.string().trim().min(2, 'Informe o responsável pela palavra.'),
})

const membroSchema = z.object({
  nome: z.string().trim().min(3, 'Informe o nome completo do membro.'),
  telefone: z.string().trim().min(8, 'Informe um telefone válido para contato pastoral.'),
  email: z.string().trim().email('Informe um e-mail válido.').or(z.literal('')),
})

const lancamentoSchema = z.object({
  identificacao: z.string().trim().min(2, 'Informe o membro ou finalidade do lançamento.'),
  valor: z
    .string()
    .trim()
    .refine((v) => parsePtBrCurrency(v) > 0, 'Informe um valor maior que zero (ex: 150,00).'),
  formaPagamento: z.enum(['PIX', 'DINHEIRO', 'TRANSFERENCIA', 'CARTAO_DEBITO']),
})

const louvorSchema = z.object({
  hino: z.string().trim().min(2, 'Informe o título do hino ou cântico.'),
  ministro: z.string().trim().min(2, 'Informe quem conduzirá o louvor.'),
})

export function ActionSheets({
  activeSheet,
  onClose,
  onNavigate,
  onLogout,
  privacyMode = false,
  onTogglePrivacy,
  isDark = false,
  onToggleDark,
  highContrast = false,
  onToggleHighContrast,
  largeFont = false,
  onToggleLargeFont,
}: ActionSheetsProps) {
  const [cultoTema, setCultoTema] = useState('')
  const [cultoData, setCultoData] = useState('27/04/2026 19:00')
  const [cultoPreletor, setCultoPreletor] = useState('')
  const [membroNome, setMembroNome] = useState('')
  const [membroTelefone, setMembroTelefone] = useState('')
  const [membroEmail, setMembroEmail] = useState('')
  const [lancamentoIdent, setLancamentoIdent] = useState('')
  const [lancamentoValor, setLancamentoValor] = useState('')
  const [lancamentoMetodo, setLancamentoMetodo] = useState<'PIX' | 'DINHEIRO' | 'TRANSFERENCIA' | 'CARTAO_DEBITO'>('PIX')
  const [lancamentoObs, setLancamentoObs] = useState('')
  const [louvorHino, setLouvorHino] = useState('')
  const [louvorMinistro, setLouvorMinistro] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const resetAndClose = () => {
    setFormError(null)
    setIsSubmitting(false)
    onClose()
  }

  const handleSaveCulto = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = cultoSchema.safeParse({
      tema: cultoTema,
      dataHora: cultoData,
      preletor: cultoPreletor,
    })
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Revise os campos obrigatórios.')
      return
    }
    toast.success('Culto registrado na programação', {
      description: `${parsed.data.tema} (${parsed.data.dataHora})`,
    })
    setCultoTema('')
    setCultoPreletor('')
    resetAndClose()
    onNavigate?.('cultos')
  }

  const handleSaveMembro = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = membroSchema.safeParse({
      nome: membroNome,
      telefone: membroTelefone,
      email: membroEmail,
    })
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Revise os dados do membro.')
      return
    }
    toast.success('Ficha de membro cadastrada', {
      description: `${parsed.data.nome} adicionado ao rol ativo da congregação.`,
    })
    setMembroNome('')
    setMembroTelefone('')
    setMembroEmail('')
    resetAndClose()
    onNavigate?.('membros')
  }

  const handleSaveLancamento = async (e: React.FormEvent, tipo: 'DIZIMO' | 'OFERTA') => {
    e.preventDefault()
    const parsed = lancamentoSchema.safeParse({
      identificacao: lancamentoIdent,
      valor: lancamentoValor,
      formaPagamento: lancamentoMetodo,
    })
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Revise os dados financeiros.')
      return
    }
    const valorNumerico = parsePtBrCurrency(parsed.data.valor)
    setIsSubmitting(true)
    try {
      if (tipo === 'DIZIMO') {
        const res = await churchWebApi.registrarDizimo('2', {
          membroNome: parsed.data.identificacao,
          valor: valorNumerico,
          formaPagamento: parsed.data.formaPagamento,
          observacao: lancamentoObs.trim() || undefined,
        })
        if (res.queued) {
          toast.info('Dízimo salvo na fila offline', {
            description: 'Será sincronizado automaticamente assim que a conexão voltar.',
          })
        } else {
          toast.success('Dízimo registrado no livro-caixa')
        }
      } else {
        toast.success('Oferta registrada no livro-caixa', {
          description: `${parsed.data.identificacao} · ${parsed.data.formaPagamento}`,
        })
      }
      setLancamentoIdent('')
      setLancamentoValor('')
      setLancamentoObs('')
      resetAndClose()
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message || 'O servidor recusou o lançamento. Revise os dados.')
        setIsSubmitting(false)
        return
      }
      try {
        await enqueueOfflineOperation({
          url: `/api/proxy/cultos/2/${tipo === 'DIZIMO' ? 'dizimos' : 'ofertas'}`,
          method: 'POST',
          body: {
            identificacao: parsed.data.identificacao,
            valor: valorNumerico,
            formaPagamento: parsed.data.formaPagamento,
            observacao: lancamentoObs.trim() || undefined,
          },
          description: `Registrar ${tipo === 'DIZIMO' ? 'dízimo' : 'oferta'}`,
        })
        toast.info('Sem conexão: lançamento guardado na fila offline', {
          description: 'Será enviado automaticamente quando o servidor estiver acessível.',
        })
        setLancamentoIdent('')
        setLancamentoValor('')
        setLancamentoObs('')
        resetAndClose()
      } catch {
        setFormError('Não foi possível salvar o lançamento. Verifique a conexão e tente novamente.')
        setIsSubmitting(false)
      }
    }
  }

  const handleSaveLouvor = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = louvorSchema.safeParse({ hino: louvorHino, ministro: louvorMinistro })
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Preencha o hino e o ministro.')
      return
    }
    toast.success('Louvor adicionado à liturgia do culto', {
      description: `${parsed.data.hino} · ${parsed.data.ministro}`,
    })
    setLouvorHino('')
    setLouvorMinistro('')
    resetAndClose()
  }

  return (
    <Sheet open={activeSheet !== null} onOpenChange={(open) => !open && resetAndClose()}>
      <SheetContent
        side={activeSheet === 'menu' ? 'bottom' : 'right'}
        className={
          activeSheet === 'menu'
            ? 'rounded-t-2xl max-h-[85vh] overflow-y-auto px-5 pb-8 pt-6'
            : 'w-full sm:max-w-md overflow-y-auto px-6 py-6'
        }
      >
        {activeSheet === 'novo-culto' && (
          <form onSubmit={handleSaveCulto} className="flex flex-col h-full gap-5">
            <SheetHeader className="p-0">
              <SheetTitle className="text-xl">Novo culto</SheetTitle>
              <SheetDescription>
                Abra um culto ao vivo ou deixe agendado na escala da congregação.
              </SheetDescription>
            </SheetHeader>

            {formError && (
              <div role="alert" className="rounded-lg border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-sm font-medium text-destructive-ink">
                {formError}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sheet-culto-tema">Tema ou ocasião</Label>
                <Input
                  id="sheet-culto-tema"
                  value={cultoTema}
                  onChange={(e) => {
                    setCultoTema(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="Ex: Culto da Família · Salmo 23"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sheet-culto-data">Data e horário</Label>
                <Input
                  id="sheet-culto-data"
                  value={cultoData}
                  onChange={(e) => {
                    setCultoData(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="DD/MM/AAAA HH:MM"
                  className="kpi-tabular"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sheet-culto-preletor">Responsável pela palavra</Label>
                <Input
                  id="sheet-culto-preletor"
                  value={cultoPreletor}
                  onChange={(e) => {
                    setCultoPreletor(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="Ex: Pr. João Silva"
                />
              </div>
            </div>

            <SheetFooter className="p-0 pt-4 sm:flex-row sm:justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetAndClose}>
                Cancelar
              </Button>
              <Button type="submit">Salvar culto</Button>
            </SheetFooter>
          </form>
        )}

        {activeSheet === 'novo-membro' && (
          <form onSubmit={handleSaveMembro} className="flex flex-col h-full gap-5">
            <SheetHeader className="p-0">
              <SheetTitle className="text-xl">Cadastrar membro</SheetTitle>
              <SheetDescription>
                Registre os dados essenciais de contato e acompanhamento pastoral.
              </SheetDescription>
            </SheetHeader>

            {formError && (
              <div role="alert" className="rounded-lg border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-sm font-medium text-destructive-ink">
                {formError}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sheet-membro-nome">Nome completo</Label>
                <Input
                  id="sheet-membro-nome"
                  value={membroNome}
                  onChange={(e) => {
                    setMembroNome(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="Nome e sobrenome"
                  autoComplete="name"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sheet-membro-tel">Telefone / WhatsApp</Label>
                <Input
                  id="sheet-membro-tel"
                  type="tel"
                  inputMode="tel"
                  value={membroTelefone}
                  onChange={(e) => {
                    setMembroTelefone(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="(11) 98765-4321"
                  className="kpi-tabular"
                  autoComplete="tel"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sheet-membro-email">E-mail (opcional)</Label>
                <Input
                  id="sheet-membro-email"
                  type="email"
                  value={membroEmail}
                  onChange={(e) => {
                    setMembroEmail(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="nome@exemplo.com.br"
                  autoComplete="email"
                />
              </div>
            </div>

            <SheetFooter className="p-0 pt-4 sm:flex-row sm:justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetAndClose}>
                Cancelar
              </Button>
              <Button type="submit">Cadastrar membro</Button>
            </SheetFooter>
          </form>
        )}

        {(activeSheet === 'registrar-dizimo' || activeSheet === 'registrar-oferta') && (
          <form
            onSubmit={(e) =>
              void handleSaveLancamento(e, activeSheet === 'registrar-dizimo' ? 'DIZIMO' : 'OFERTA')
            }
            className="flex flex-col h-full gap-5"
          >
            <SheetHeader className="p-0">
              <SheetTitle className="text-xl">
                {activeSheet === 'registrar-dizimo' ? 'Registrar dízimo' : 'Registrar oferta'}
              </SheetTitle>
              <SheetDescription>
                Lançamento auditável vinculado ao livro-caixa com suporte a fila offline.
              </SheetDescription>
            </SheetHeader>

            {formError && (
              <div role="alert" className="rounded-lg border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-sm font-medium text-destructive-ink">
                {formError}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sheet-fin-ident">
                  {activeSheet === 'registrar-dizimo' ? 'Membro dizimista' : 'Finalidade da oferta'}
                </Label>
                <Input
                  id="sheet-fin-ident"
                  value={lancamentoIdent}
                  onChange={(e) => {
                    setLancamentoIdent(e.target.value)
                    setFormError(null)
                  }}
                  placeholder={
                    activeSheet === 'registrar-dizimo'
                      ? 'Ex: João Silva'
                      : 'Ex: Oferta Regular, Missões ou Ação Social'
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sheet-fin-valor">Valor em reais (R$)</Label>
                <Input
                  id="sheet-fin-valor"
                  inputMode="decimal"
                  value={lancamentoValor}
                  onChange={(e) => {
                    setLancamentoValor(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="0,00"
                  className="kpi-tabular text-lg font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-sm font-medium text-foreground block">Meio de recebimento</span>
                <div role="group" aria-label="Meio de recebimento" className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['PIX', 'PIX'],
                      ['DINHEIRO', 'Espécie'],
                      ['TRANSFERENCIA', 'Transferência'],
                      ['CARTAO_DEBITO', 'Cartão débito'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={lancamentoMetodo === val}
                      onClick={() => setLancamentoMetodo(val)}
                      className={`min-h-11 px-3 py-2 rounded-lg border text-sm font-medium transition-colors duration-150 ${
                        lancamentoMetodo === val
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-card text-foreground border-border hover:bg-accent'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sheet-fin-obs">Observação de tesouraria (opcional)</Label>
                <Textarea
                  id="sheet-fin-obs"
                  value={lancamentoObs}
                  onChange={(e) => setLancamentoObs(e.target.value)}
                  placeholder="Ex: Envelope nº 14, conferido na mesa."
                  rows={2}
                />
              </div>
            </div>

            <SheetFooter className="p-0 pt-4 sm:flex-row sm:justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetAndClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Registrando…' : 'Confirmar lançamento'}
              </Button>
            </SheetFooter>
          </form>
        )}

        {activeSheet === 'adicionar-louvor' && (
          <form onSubmit={handleSaveLouvor} className="flex flex-col h-full gap-5">
            <SheetHeader className="p-0">
              <SheetTitle className="text-xl">Adicionar louvor ao culto</SheetTitle>
              <SheetDescription>
                Inclua o cântico e o ministro responsável na ordem litúrgica.
              </SheetDescription>
            </SheetHeader>

            {formError && (
              <div role="alert" className="rounded-lg border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-sm font-medium text-destructive-ink">
                {formError}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sheet-louvor-hino">Título do hino ou cântico</Label>
                <Input
                  id="sheet-louvor-hino"
                  value={louvorHino}
                  onChange={(e) => {
                    setLouvorHino(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="Ex: Castelo Forte / Grande é o Senhor"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sheet-louvor-ministro">Ministro ou grupo</Label>
                <Input
                  id="sheet-louvor-ministro"
                  value={louvorMinistro}
                  onChange={(e) => {
                    setLouvorMinistro(e.target.value)
                    setFormError(null)
                  }}
                  placeholder="Ex: Ana Paula / Conjunto Betel"
                />
              </div>
            </div>

            <SheetFooter className="p-0 pt-4 sm:flex-row sm:justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetAndClose}>
                Cancelar
              </Button>
              <Button type="submit">Incluir na ordem</Button>
            </SheetFooter>
          </form>
        )}

        {activeSheet === 'menu' && (
          <div className="space-y-5">
            <SheetHeader className="p-0 text-left">
              <SheetTitle className="text-lg">Opções e acessibilidade</SheetTitle>
              <SheetDescription>
                Ajuste a leitura para uso no púlpito, recepção ou secretaria.
              </SheetDescription>
            </SheetHeader>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {onTogglePrivacy && (
                <Button
                  type="button"
                  variant={privacyMode ? 'default' : 'outline'}
                  className="justify-start"
                  onClick={onTogglePrivacy}
                >
                  {privacyMode ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
                  <span>{privacyMode ? 'Mostrar valores' : 'Modo Púlpito (ocultar R$)'}</span>
                </Button>
              )}

              {onToggleDark && (
                <Button
                  type="button"
                  variant={isDark ? 'default' : 'outline'}
                  className="justify-start"
                  onClick={onToggleDark}
                >
                  {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                  <span>{isDark ? 'Tema claro' : 'Tema noturno santuário'}</span>
                </Button>
              )}

              {onToggleHighContrast && (
                <Button
                  type="button"
                  variant={highContrast ? 'default' : 'outline'}
                  className="justify-start"
                  onClick={onToggleHighContrast}
                >
                  <Contrast aria-hidden="true" />
                  <span>Alto Contraste AAA</span>
                </Button>
              )}

              {onToggleLargeFont && (
                <Button
                  type="button"
                  variant={largeFont ? 'default' : 'outline'}
                  className="justify-start"
                  onClick={onToggleLargeFont}
                >
                  <Type aria-hidden="true" />
                  <span>Fonte A+ (115%)</span>
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                className="justify-start"
                onClick={() => {
                  resetAndClose()
                  onNavigate?.('conferencia')
                }}
              >
                <ShieldCheck aria-hidden="true" />
                <span>Conferência 4 olhos</span>
              </Button>

              {onLogout && (
                <Button
                  type="button"
                  variant="destructive"
                  className="justify-start"
                  onClick={() => {
                    resetAndClose()
                    onLogout()
                  }}
                >
                  <LogOut aria-hidden="true" />
                  <span>Encerrar sessão</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
