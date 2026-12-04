'use client'

import React, { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  DollarSign,
  Gift,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

/**
 * Converte string monetária em formato pt-BR (ex: "1.200,50") ou decimal ("15650.50") para número.
 */
export function parsePtBrCurrency(raw: string): number {
  const cleaned = raw.trim().replace(/[^\d.,-]/g, '')
  if (!cleaned) return 0

  let normalized = cleaned
  if (cleaned.includes(',')) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.')
  } else if ((cleaned.match(/\./g) || []).length > 1) {
    normalized = cleaned.replace(/\./g, '')
  }

  const parsed = Number.parseFloat(normalized)
  return Number.isFinite(parsed) ? parsed : 0
}

export function ConferenciaScreen({ onBack }: { onBack: () => void }) {
  const [valorConferido, setValorConferido] = useState('15650.50')
  const [segundoConferente, setSegundoConferente] = useState('Pb. Marcos Almeida')
  const [semAjudante, setSemAjudante] = useState(false)
  const [observacoes, setObservacoes] = useState('')
  const [auditError, setAuditError] = useState<string | null>(null)
  const [isLocked, setIsLocked] = useState(false)

  const dados = {
    dizimosCalculado: 12450.5,
    ofertasCalculado: 3200.0,
    totalCalculado: 15650.5,
  }

  const valor = parsePtBrCurrency(valorConferido)
  const diferenca = valor - dados.totalCalculado
  const status = Math.abs(diferenca) < 0.01 ? 'CONFERIDO' : 'DIVERGENTE'

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)

  const handleConfirmReconciliation = () => {
    setAuditError(null)

    if (!semAjudante && segundoConferente.trim().length < 3) {
      setAuditError('Informe o nome do segundo conferente para cumprir a regra de quatro olhos.')
      return
    }

    if (semAjudante && observacoes.trim().length < 10) {
      setAuditError(
        'Para registrar sem segundo conferente, descreva a justificativa nas observações (mínimo 10 caracteres).',
      )
      return
    }

    if (status === 'DIVERGENTE' && observacoes.trim().length < 5) {
      setAuditError('Há divergência entre o sistema e o físico: registre o motivo nas observações.')
      return
    }

    setIsLocked(true)
    toast.success('Ata de conferência lacrada com sucesso', {
      description:
        status === 'CONFERIDO'
          ? 'Valores conciliados e auditados em quatro olhos.'
          : 'Conferência registrada com ressalva de divergência para revisão pastoral.',
    })
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background text-foreground">
      {/* Cabeçalho Editorial Estruturado */}
      <header className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-border bg-background hover:bg-accent rounded-lg transition-colors duration-150 shrink-0"
            >
              <ArrowLeft aria-hidden="true" className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">
                Conferência Financeira
              </h1>
              <p className="text-xs text-muted-foreground">
                Protocolo de auditoria em quatro olhos · Tesouraria local
              </p>
            </div>
          </div>

          {isLocked && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft text-success-ink border border-success-border px-3 py-1 text-xs font-semibold shrink-0">
              <Lock aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Caixa lacrado</span>
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Região Viva Acessível de Status da Conciliação */}
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl p-4 border flex items-start gap-3 ${
              status === 'CONFERIDO'
                ? 'bg-success-soft border-success-border'
                : 'bg-warning-soft border-warning-border'
            }`}
          >
            {status === 'CONFERIDO' ? (
              <CheckCircle2
                aria-hidden="true"
                className="w-5 h-5 text-success-ink shrink-0 mt-0.5"
              />
            ) : (
              <AlertCircle
                aria-hidden="true"
                className="w-5 h-5 text-warning-ink shrink-0 mt-0.5"
              />
            )}
            <div>
              <p
                className={`font-semibold text-base ${
                  status === 'CONFERIDO' ? 'text-success-ink' : 'text-warning-ink'
                }`}
              >
                {status === 'CONFERIDO' ? 'Conferência OK' : 'Divergência Detectada'}
              </p>
              <p className="text-foreground/85 text-sm mt-0.5">
                {status === 'CONFERIDO'
                  ? 'Os valores conferem perfeitamente.'
                  : `Diferença apurada de ${formatCurrency(Math.abs(diferenca))}`}
              </p>
            </div>
          </div>

          {auditError && (
            <div
              role="alert"
              className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive-ink"
            >
              {auditError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Coluna Esquerda: Valores do Sistema + Contagem Física */}
            <div className="lg:col-span-7 space-y-5">
              <section aria-labelledby="heading-valores-calc" className="space-y-2.5">
                <h2 id="heading-valores-calc" className="text-sm font-semibold text-foreground">
                  Valores Calculados
                </h2>
                <div className="bg-card border border-border rounded-xl overflow-hidden divide-y divide-border">
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <DollarSign aria-hidden="true" className="w-4 h-4 text-success-ink" />
                      <span className="text-foreground font-medium text-sm">Dízimos</span>
                    </div>
                    <span className="text-foreground font-semibold kpi-tabular">
                      {formatCurrency(dados.dizimosCalculado)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Gift aria-hidden="true" className="w-4 h-4 text-brand-gold-ink" />
                      <span className="text-foreground font-medium text-sm">Ofertas</span>
                    </div>
                    <span className="text-foreground font-semibold kpi-tabular">
                      {formatCurrency(dados.ofertasCalculado)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5 bg-muted/35">
                    <span className="text-foreground font-semibold text-sm">Total Calculado</span>
                    <span className="text-lg font-semibold text-primary kpi-tabular">
                      {formatCurrency(dados.totalCalculado)}
                    </span>
                  </div>
                </div>
              </section>

              {/* Contagem Física */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-2.5">
                <Label htmlFor="valor-conferido" className="text-sm font-semibold text-foreground block">
                  Valor Conferido (Digite o total contado em mesa)
                </Label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground select-none"
                  >
                    R$
                  </span>
                  <Input
                    id="valor-conferido"
                    type="text"
                    inputMode="decimal"
                    disabled={isLocked}
                    aria-describedby="valor-conferido-ajuda"
                    value={valorConferido}
                    onChange={(e) => {
                      setValorConferido(e.target.value)
                      setAuditError(null)
                    }}
                    placeholder="0,00"
                    className="pl-10 min-h-12 text-xl font-semibold kpi-tabular"
                  />
                </div>
                <p id="valor-conferido-ajuda" className="text-xs text-muted-foreground">
                  Use ponto ou vírgula como separador decimal (ex: 1.200,50).
                </p>
              </div>

              {/* Bloco de Governança 4 Olhos */}
              <section
                aria-labelledby="heading-quatro-olhos"
                className="rounded-xl border border-border bg-card p-5 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="w-4 h-4 text-primary" />
                  <h2 id="heading-quatro-olhos" className="text-sm font-semibold text-foreground">
                    Verificação em quatro olhos
                  </h2>
                </div>

                {!semAjudante && (
                  <div className="space-y-1.5">
                    <Label htmlFor="segundo-conferente" className="text-sm font-medium">
                      Segundo conferente (diácono, presbítero ou cooperador)
                    </Label>
                    <Input
                      id="segundo-conferente"
                      disabled={isLocked}
                      value={segundoConferente}
                      onChange={(e) => {
                        setSegundoConferente(e.target.value)
                        setAuditError(null)
                      }}
                      placeholder="Nome completo da testemunha de conferência"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/35 px-3.5 py-3 min-h-[48px]">
                  <Label htmlFor="switch-sem-ajudante" className="text-sm text-foreground cursor-pointer">
                    Registrar excepcionalmente sem segundo conferente (exige justificativa)
                  </Label>
                  <Switch
                    id="switch-sem-ajudante"
                    aria-label="Registrar sem segundo conferente"
                    disabled={isLocked}
                    checked={semAjudante}
                    onCheckedChange={(checked) => {
                      setSemAjudante(checked)
                      setAuditError(null)
                    }}
                  />
                </div>
              </section>
            </div>

            {/* Coluna Direita: Espelho da Ata + Observações */}
            <div className="lg:col-span-5 space-y-5">
              <section
                aria-labelledby="heading-detalhes-conf"
                className="bg-card border border-border rounded-xl p-5 space-y-3"
              >
                <h2 id="heading-detalhes-conf" className="text-sm font-semibold text-foreground">
                  Detalhes da Conferência
                </h2>

                <div className="space-y-2.5 pt-1 text-sm">
                  <div className="flex justify-between items-baseline">
                    <span className="text-muted-foreground">Total Calculado</span>
                    <span className="font-semibold text-foreground kpi-tabular">
                      {formatCurrency(dados.totalCalculado)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-muted-foreground">Total Conferido</span>
                    <span className="font-semibold text-foreground kpi-tabular">
                      {formatCurrency(valor)}
                    </span>
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between items-baseline">
                    <span
                      className={`font-semibold ${
                        status === 'CONFERIDO'
                          ? 'text-success-ink'
                          : diferenca > 0
                            ? 'text-warning-ink'
                            : 'text-destructive-ink'
                      }`}
                    >
                      {status === 'CONFERIDO' ? 'Diferença' : diferenca > 0 ? 'Excesso' : 'Falta'}
                    </span>
                    <span
                      className={`font-semibold text-lg kpi-tabular ${
                        status === 'CONFERIDO'
                          ? 'text-success-ink'
                          : diferenca > 0
                            ? 'text-warning-ink'
                            : 'text-destructive-ink'
                      }`}
                    >
                      {diferenca > 0 ? '+' : ''}
                      {formatCurrency(diferenca)}
                    </span>
                  </div>
                </div>
              </section>

              <div className="rounded-xl border border-border bg-card p-5 space-y-2">
                <Label
                  htmlFor="observacoes-conferencia"
                  className="text-sm font-semibold text-foreground block"
                >
                  Observações {semAjudante || status === 'DIVERGENTE' ? '(Obrigatório)' : '(Opcional)'}
                </Label>
                <Textarea
                  id="observacoes-conferencia"
                  disabled={isLocked}
                  value={observacoes}
                  onChange={(e) => {
                    setObservacoes(e.target.value)
                    setAuditError(null)
                  }}
                  placeholder="Ex: Faltaram alguns trocados, valor já descontado…"
                  rows={4}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rodapé de Decisão Auditada */}
      <footer className="sticky bottom-0 z-10 bg-card/95 backdrop-blur border-t border-border px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-4xl mx-auto flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="sm:min-w-[140px]"
            onClick={onBack}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={isLocked}
            onClick={handleConfirmReconciliation}
            className={`sm:min-w-[220px] font-semibold ${
              status === 'CONFERIDO'
                ? 'bg-success text-success-foreground hover:bg-success/90'
                : 'bg-warning text-warning-foreground hover:bg-warning/90'
            }`}
          >
            {isLocked
              ? 'Conferência lacrada'
              : status === 'CONFERIDO'
                ? 'Confirmar'
                : 'Conferir Mesmo Assim'}
          </Button>
        </div>
      </footer>
    </div>
  )
}
