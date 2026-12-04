"use client"

import { useState, type FormEvent } from "react"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, Church, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoginScreenProps {
  onLogin: () => void
}

const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Digite seu e-mail")
    .email("E-mail invalido"),
  password: z
    .string()
    .min(1, "Digite sua senha")
    .min(6, "Senha deve ter pelo menos 6 caracteres"),
})

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)

  const validateForm = () => {
    const parsed = loginFormSchema.safeParse({ email, password })
    if (parsed.success) {
      setErrors({})
      return true
    }

    const newErrors: { email?: string; password?: string } = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (field === "email" && !newErrors.email) {
        newErrors.email = issue.message
      } else if (field === "password" && !newErrors.password) {
        newErrors.password = issue.message
      }
    }
    setErrors(newErrors)
    return false
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setServerError(null)
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: email.trim(), senha: password }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setServerError(
          typeof data?.message === "string" && data.message
            ? data.message
            : "Credenciais inválidas. Verifique seu e-mail e senha."
        )
        return
      }

      onLogin()
    } catch {
      setServerError("Não foi possível conectar ao servidor. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-full bg-background flex flex-col justify-center px-4 sm:px-6 py-8">
      <div className="w-full max-w-md mx-auto rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-xs">
        {/* Header com Logo */}
        <div className="flex flex-col items-center justify-center pb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
            <Church aria-hidden="true" className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-center">
            Igreja Ipiranga
          </h1>
          <p className="text-sm text-muted-foreground mt-1 text-center">
            Sistema de Gestao
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
            >
              {serverError}
            </div>
          )}

          {/* Campo Email */}
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium">
              E-mail
            </Label>
            <Input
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
              aria-describedby={errors.email ? "email-error" : undefined}
              className={cn(
                "h-12 text-base px-3.5 rounded-lg border-border/80 transition-colors duration-150",
                errors.email && "border-destructive focus-visible:ring-destructive"
              )}
              autoComplete="email"
            />
            {errors.email && (
              <p id="email-error" className="text-sm text-destructive font-medium">
                {errors.email}
              </p>
            )}
          </div>

          {/* Campo Senha */}
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-medium">
              Senha
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) setErrors({ ...errors, password: undefined })
                  if (serverError) setServerError(null)
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
                className={cn(
                  "h-12 text-base px-3.5 pr-12 rounded-lg border-border/80 transition-colors duration-150",
                  errors.password && "border-destructive focus-visible:ring-destructive"
                )}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1.5 rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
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
              <p id="password-error" className="text-sm text-destructive font-medium">
                {errors.password}
              </p>
            )}
          </div>

          {/* Link Esqueci Senha */}
          <div className="flex justify-end">
            <button
              type="button"
              className="text-primary font-medium text-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              Esqueci minha senha
            </button>
          </div>

          {/* Botao Entrar */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 text-base font-semibold rounded-lg transition-all duration-150 active:scale-[0.98]"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 aria-hidden="true" className="w-4 h-4 mr-2 animate-spin" />
                Entrando...
              </>
            ) : (
              "Entrar"
            )}
          </Button>

          {/* Divisor */}
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/80" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-card px-3 text-xs uppercase tracking-wider text-muted-foreground">
                ou
              </span>
            </div>
          </div>

          {/* Criar Conta */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-12 text-base font-medium rounded-lg border-border/80 hover:bg-muted/50 transition-all duration-150 active:scale-[0.98]"
            size="lg"
          >
            Criar nova conta
          </Button>
        </form>
      </div>

      {/* Footer */}
      <div className="px-6 pt-6 pb-8 text-center">
        <p className="text-xs text-muted-foreground font-mono">
          Versao 1.0.0
        </p>
      </div>
    </div>
  )
}
