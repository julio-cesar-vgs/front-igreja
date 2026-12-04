'use client'

import { useRef, useState, type FormEvent } from 'react'
import { z } from 'zod'
import { toast } from 'sonner'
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
import { Church, Contrast, Eye, EyeOff, Loader2, ShieldCheck, Type } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoginScreenProps {
  onLogin: () => void
}

const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Digite seu e-mail').email('E-mail invalido'),
  password: z
    .string()
    .min(1, 'Digite sua senha')
    .min(6, 'Senha deve ter pelo menos 6 caracteres'),
})

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const emailInputRef = useRef<HTMLInputElement>(null)
  const passwordInputRef = useRef<HTMLInputElement>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [highContrast, setHighContrast] = useState(false)
  const [largeFont, setLargeFont] = useState(false)
  const [dialogMode, setDialogMode] = useState<null | 'reset' | 'request'>(null)
  const [recoveryEmail, setRecoveryEmail] = useState('')

  const toggleHighContrast = () => {
    const next = !highContrast
    setHighContrast(next)
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('high-contrast', next)
    }
  }

  const toggleLargeFont = () => {
    const next = !largeFont
    setLargeFont(next)
    if (typeof document !== 'undefined') {
      document.documentElement.style.fontSize = next ? '115%' : ''
    }
  }

  const validateForm = () => {
    const parsed = loginFormSchema.safeParse({ email, password })
    if (parsed.success) {
      setErrors({})
      return true
    }

    const newErrors: { email?: string; password?: string } = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (field === 'email' && !newErrors.email) {
        newErrors.email = issue.message
      } else if (field === 'password' && !newErrors.password) {
        newErrors.password = issue.message
      }
    }
    setErrors(newErrors)

    if (newErrors.email) {
      emailInputRef.current?.focus()
    } else if (newErrors.password) {
      passwordInputRef.current?.focus()
    }
    return false
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setServerError(null)
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email: email.trim(), senha: password }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setServerError(
          typeof data?.message === 'string' && data.message
            ? data.message
            : 'Credenciais inválidas. Verifique seu e-mail e senha.',
        )
        return
      }

      onLogin()
    } catch {
      setServerError('Não foi possível conectar ao servidor. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAuxiliarySubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!recoveryEmail.trim() || !recoveryEmail.includes('@')) {
      toast.error('Informe um e-mail institucional válido.')
      return
    }
    toast.success(
      dialogMode === 'reset'
        ? 'Instruções enviadas para o seu e-mail'
        : 'Solicitação encaminhada à secretaria da igreja',
    )
    setRecoveryEmail('')
    setDialogMode(null)
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col">
      {/* Barra Superior Discreta de Acessibilidade no Login */}
      <header className="w-full px-4 sm:px-8 py-3 border-b border-border bg-card flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-xs">
            II
          </div>
          <span className="text-sm font-semibold text-foreground">Igreja Ipiranga</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={highContrast}
            onClick={toggleHighContrast}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[38px] border transition-colors duration-150',
              highContrast
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-foreground border-border hover:bg-accent',
            )}
          >
            <Contrast aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Alto Contraste</span>
          </button>
          <button
            type="button"
            aria-pressed={largeFont}
            onClick={toggleLargeFont}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium min-h-[38px] border transition-colors duration-150',
              largeFont
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-foreground border-border hover:bg-accent',
            )}
          >
            <Type aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Fonte A+</span>
          </button>
        </div>
      </header>

      {/* Corpo Assimétrico Institucional */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Coluna Editorial de Contexto (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col gap-6 pr-4">
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5 text-primary" />
              <span>Ambiente administrativo com conferência em quatro olhos</span>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-semibold tracking-tight text-foreground leading-tight">
                Zelo pastoral e transparência em cada culto.
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed">
                Acompanhe a liturgia, o cuidado com os membros e o fechamento auditado da tesouraria da Sede Matriz e congregações.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-border text-sm">
              <div>
                <dt className="font-semibold text-foreground">Operação contínua</dt>
                <dd className="text-xs text-muted-foreground mt-0.5">
                  Fila local resiliente em caso de oscilação de rede no templo.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Leitura confortável</dt>
                <dd className="text-xs text-muted-foreground mt-0.5">
                  Tipografia calibrada e modo púlpito com ocultação imediata de valores.
                </dd>
              </div>
            </dl>
          </div>

          {/* Ficha de Autenticação (Única Camada de Contenção) */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto rounded-xl border border-border bg-card p-6 sm:p-8">
            <div className="flex flex-col items-start pb-6 border-b border-border mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <Church aria-hidden="true" className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Igreja Ipiranga
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Sistema de Gestão Congregacional
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate aria-busy={isLoading} className="space-y-4">
              {serverError && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive-border bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive-ink"
                >
                  {serverError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium">
                  E-mail
                </Label>
                <Input
                  ref={emailInputRef}
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors({ ...errors, email: undefined })
                    if (serverError) setServerError(null)
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className="min-h-12"
                  autoComplete="email"
                />
                {errors.email && (
                  <p
                    id="email-error"
                    aria-live="polite"
                    className="text-sm text-destructive-ink font-medium"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Senha
                  </Label>
                  <button
                    type="button"
                    onClick={() => setDialogMode('reset')}
                    className="min-h-9 px-1.5 text-primary font-medium text-xs hover:underline rounded"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <div className="relative">
                  <Input
                    ref={passwordInputRef}
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Digite sua senha"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password) setErrors({ ...errors, password: undefined })
                      if (serverError) setServerError(null)
                    }}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    className="min-h-12 pr-12"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-muted-foreground hover:text-foreground rounded-lg transition-colors duration-150"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="w-4 h-4" />
                    ) : (
                      <Eye aria-hidden="true" className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="password-error"
                    aria-live="polite"
                    className="text-sm text-destructive-ink font-medium"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full min-h-12 text-base font-semibold"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      aria-hidden="true"
                      className="w-4 h-4 mr-2 motion-safe:animate-spin"
                    />
                    <span>Entrando…</span>
                  </>
                ) : (
                  <span>Entrar</span>
                )}
              </Button>

              <div className="pt-3 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogMode('request')}
                  className="w-full min-h-11 text-sm font-medium"
                >
                  Criar nova conta
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <footer className="px-6 py-4 text-center border-t border-border bg-card">
        <p className="text-xs text-muted-foreground">
          Igreja Ipiranga · <span className="kpi-tabular">1.1.0</span>
        </p>
      </footer>

      <Dialog open={dialogMode !== null} onOpenChange={(open) => !open && setDialogMode(null)}>
        <DialogContent>
          <form onSubmit={handleAuxiliarySubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {dialogMode === 'reset' ? 'Recuperação de acesso' : 'Solicitar credencial'}
              </DialogTitle>
              <DialogDescription>
                {dialogMode === 'reset'
                  ? 'Informe seu e-mail cadastrado para receber o link temporário de redefinição.'
                  : 'Novos acessos são habilitados pela secretaria ou pastor local. Informe seu e-mail.'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label htmlFor="aux-email">E-mail</Label>
              <Input
                id="aux-email"
                type="email"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder="nome@igrejaipiranga.com.br"
                autoComplete="email"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogMode(null)}>
                Cancelar
              </Button>
              <Button type="submit">Enviar solicitação</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
